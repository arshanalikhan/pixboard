// Claude Code hooks. Reads one JSON event on stdin, writes the host's JSON reply on stdout, always exits 0:
// on any error the hook allows the call and logs one line, so the agent keeps working.
import { appendFileSync, mkdirSync, readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import { OUTPUT_CAP, REPLACE_CHUNK_BYTES, REPLACE_RETURN_BYTES, REPLACE_TRIGGER_BYTES } from "./constants.mjs";
import { bytes, chunkDocument, lineChunks } from "./chunk.mjs";
import { dataRoot, resolveProject } from "./project.mjs";
import { buildState } from "./resume.mjs";
import { commandKey, rerunView, storable } from "./rerun.mjs";
import { openStore, rankTexts, words } from "./store.mjs";
import { INSTRUCTIONS } from "./server.mjs";

const EDIT_TOOLS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);
const MEMORY_FILES = ["CLAUDE.md", "AGENTS.md", ".claude/CLAUDE.md"];

function out(event, fields) {
  return JSON.stringify({ hookSpecificOutput: { hookEventName: event, ...fields } });
}

/** The text a tool result holds, and how to put a replacement back in the same shape. */
function textOf(tool, resp) {
  if (typeof resp === "string") return { text: resp, put: (t) => t };
  if (!resp || typeof resp !== "object") return null;
  if (tool === "Bash" && typeof resp.stdout === "string") {
    const err = typeof resp.stderr === "string" && resp.stderr ? "\n[stderr]\n" + resp.stderr : "";
    // Claude Code checks a replacement against the tool's own output shape, so keep every other field.
    return { text: resp.stdout + err, put: (t) => ({ interrupted: false, ...resp, stdout: t, stderr: "" }) };
  }
  if (typeof resp.content === "string") return { text: resp.content, put: (t) => ({ ...resp, content: t }) };
  if (typeof resp.result === "string") return { text: resp.result, put: (t) => ({ ...resp, result: t }) };
  return null;
}

function intentOf(input = {}) {
  return [input.description, input.command, input.file_path, input.pattern, input.url, input.prompt].filter((x) => typeof x === "string").join(" ");
}

/** Pick whole small chunks of the output that best match the intent + last prompt, within the budget, in reading order. */
export function replaceOutput(text, query, label) {
  const pieces = lineChunks(text, REPLACE_CHUNK_BYTES);
  let order = rankTexts(pieces, query);
  if (order.length === 0) order = pieces.map((_, i) => pieces.length - 1 - i); // no match: the end of the output first
  const picked = [];
  let used = 0;
  for (const i of order) {
    const b = bytes(pieces[i]) + 1;
    if (used + b > REPLACE_RETURN_BYTES) continue;
    picked.push(i);
    used += b;
  }
  picked.sort((a, b) => a - b);
  const shown = picked.map((i) => pieces[i]).join("\n");
  const q = words(query).slice(0, 4).join(" ") || "…";
  return `${shown}\n[${bytes(text)} B indexed as "${label}"; ctx_search({queries:["${q}"], source:${JSON.stringify(label)}}) for the rest]`;
}

export function handleHook(ev, env = process.env) {
  const event = ev.hook_event_name;
  const project = resolveProject(ev.cwd || process.cwd(), env);
  const store = openStore(project.dbPath);
  try {
    const session = ev.session_id || "unknown";
    store.setMeta("current_session", session);
    store.setMeta("last_hook_at", Date.now());
    const turn = store.currentTurn(session);

    if (event === "SessionStart") {
      // Memory files are indexed so ctx_search finds them too.
      for (const f of MEMORY_FILES) {
        const abs = path.join(project.worktree, f);
        if (existsSync(abs)) store.addSource({ label: f, session, worktree: project.worktree, chunks: chunkDocument(readFileSync(abs, "utf8"), f) });
      }
      let ctx = INSTRUCTIONS;
      if (ev.source === "compact" || ev.source === "resume") {
        const block = buildState(store.events(session));
        if (block) ctx += "\n\n" + block;
      }
      return out(event, { additionalContext: ctx });
    }

    if (event === "UserPromptSubmit") {
      if (typeof ev.prompt === "string" && ev.prompt.trim()) store.logEvent({ session, turn: turn + 1, kind: "prompt", text: ev.prompt.slice(0, 600) });
      return "";
    }

    if (event === "PreToolUse") {
      const input = ev.tool_input ?? {};
      if (ev.tool_name === "Read" && typeof input.file_path === "string" && input.offset === undefined && input.limit === undefined) {
        let size = -1;
        try { size = statSync(input.file_path).size; } catch { /* missing file: let Read report it */ }
        if (size > OUTPUT_CAP && !/\.(png|jpe?g|gif|webp|pdf|ipynb)$/i.test(input.file_path)) {
          const reason =
            `${input.file_path} is ${size} bytes, over the ${OUTPUT_CAP} B limit for a whole-file Read. Get what you need without loading it all:\n` +
            `1. Read it with offset and limit (a range of lines).\n` +
            `2. ctx_execute({language:"python", file:${JSON.stringify(input.file_path)}, code:"import os; data=open(os.environ['CTX_FILE']).read(); print(...)"}) and print only the answer.\n` +
            `3. grep or tail for the part you need, or ctx_index it and use ctx_search.`;
          store.logEvent({ session, turn, kind: "deny", tool: "Read", path: input.file_path, text: `Read denied: ${size} B`, rawBytes: size, returnedBytes: bytes(reason) });
          return out(event, { permissionDecision: "deny", permissionDecisionReason: reason });
        }
      }
      return "";
    }

    if (event === "PostToolUse") {
      const tool = ev.tool_name ?? "";
      const input = ev.tool_input ?? {};
      if (EDIT_TOOLS.has(tool)) {
        store.logEvent({ session, turn, kind: "edit", tool, path: input.file_path ?? input.notebook_path ?? null, text: `${tool} ${input.file_path ?? input.notebook_path ?? ""}` });
        return "";
      }
      if (tool.startsWith("mcp__") && tool.includes("ctx_")) return ""; // our own tools already journal themselves
      const slot = textOf(tool, ev.tool_response);
      if (!slot) return "";
      const exitCode = typeof ev.tool_response?.exitCode === "number" ? ev.tool_response.exitCode : ev.tool_response?.is_error ? 1 : 0;
      const raw = bytes(slot.text);
      // Rerun diff for shell commands: compare with this command's last run in this worktree, then remember this run.
      const exitNow = typeof ev.tool_response?.exitCode === "number" ? ev.tool_response.exitCode : null; // Bash output often has none
      let prev = null;
      if (tool === "Bash" && typeof input.command === "string" && !ev.tool_response?.interrupted) {
        const key = commandKey("shell", input.command);
        prev = store.lastRun(key, project.worktree);
        store.saveRun({ key, worktree: project.worktree, command: input.command.slice(0, 200), output: storable(slot.text), exitCode: exitNow });
      }
      if (raw <= REPLACE_TRIGGER_BYTES) {
        store.logEvent({ session, turn, kind: "tool", tool, path: input.file_path ?? null, text: `${tool}: ${intentOf(input).slice(0, 200)}`, rawBytes: raw, returnedBytes: raw, exitCode });
        return "";
      }
      const label = `${tool}:${intentOf(input).replace(/\s+/g, " ").slice(0, 60) || "output"}`;
      store.addSource({ label, session, worktree: project.worktree, chunks: chunkDocument(slot.text, label) });
      const replacement =
        (prev && rerunView(prev, { output: slot.text, exitCode: exitNow }, { label })) ||
        replaceOutput(slot.text, intentOf(input) + " " + store.lastPrompt(session), label);
      store.logEvent({ session, turn, kind: "index", tool, path: input.file_path ?? null, text: `indexed ${label} (${raw} B)`, rawBytes: raw, returnedBytes: bytes(replacement), exitCode });
      return out(event, { updatedToolOutput: slot.put(replacement) });
    }
    return "";
  } finally {
    store.close();
  }
}

export async function runHookCli(env = process.env) {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  try {
    const reply = handleHook(JSON.parse(raw || "{}"), env);
    if (reply) process.stdout.write(reply);
  } catch (e) {
    try {
      const dir = dataRoot(env);
      mkdirSync(dir, { recursive: true });
      appendFileSync(path.join(dir, "hook-errors.log"), `${new Date().toISOString()} ${e?.stack ?? e}\n`);
    } catch { /* nowhere to log */ }
  }
  process.exit(0);
}
