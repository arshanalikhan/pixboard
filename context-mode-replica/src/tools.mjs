// The MCP tools. Each handler returns { text, isError? }.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import {
  CODE_SNIPPET_MAX_BYTES, EXEC_RETURN_BYTES, EXEC_TIMEOUT_MS, INDEX_FILE_MAX_BYTES, INDEX_WALK_MAX_FILES, OUTPUT_CAP,
  REPLACE_TRIGGER_BYTES, SCOPES, SEARCH_REPLY_HITS, SNIPPET_MAX_BYTES, TOOL_ORDER, VERSION,
} from "./constants.mjs";
import { bytes, chunkDocument, cutBytes } from "./chunk.mjs";
import { safeFetch } from "./fetch.mjs";
import { buildState } from "./resume.mjs";
import { commandKey, diffOutputs, rerunView, storable } from "./rerun.mjs";
import { LANGUAGES, findRuntime, runCode } from "./sandbox.mjs";
import { sha16 } from "./project.mjs";
import { words } from "./store.mjs";

// ---------- schemas (descriptions follow the original's tool prompts) ----------

const str = (description) => ({ type: "string", description });
export const TOOLS = {
  ctx_execute: {
    description:
      'Example: `ctx_execute({language:"shell",code:"git log --oneline -5"})`. Write code that prints only the answer, not the raw data. ' +
      "Runs code in a subprocess in the project directory; only what it prints comes back. For a large file, set `file` to its path: the code gets it in the CTX_FILE environment variable. " +
      "Set `intent` when output may be large: the matching sections come back and the full output is indexed for ctx_search. Run the same code again (a test suite, a build) and large output comes back as only what changed since the last run; set `diff:false` for the normal view. `timeoutMs` defaults to and caps at 600000; then the whole process tree is killed.",
    inputSchema: {
      type: "object",
      properties: {
        language: { type: "string", enum: LANGUAGES },
        code: str("The script or shell command to run"),
        file: str("A file in the project; its absolute path is passed in CTX_FILE"),
        intent: str("What you are looking for in the output"),
        timeoutMs: { type: "number", description: "Timeout in ms (max 600000)" },
        diff: { type: "boolean", description: "When this exact code ran before and its output is large, show only what changed since then (default true)" },
      },
      required: ["language", "code"],
      additionalProperties: false,
    },
  },
  ctx_batch: {
    description:
      'Example: `ctx_batch({commands:["git log --oneline -5"],queries:["recent changes"]})`. Runs several shell commands, indexes their output, then answers several search queries over it in one call. Returns the matching sections and a one-line footer.',
    inputSchema: {
      type: "object",
      properties: {
        commands: { type: "array", items: { anyOf: [{ type: "string" }, { type: "object", properties: { label: { type: "string" }, command: { type: "string" } }, required: ["command"] }] } },
        queries: { type: "array", items: { type: "string" } },
        timeoutMs: { type: "number" },
      },
      required: ["commands", "queries"],
      additionalProperties: false,
    },
  },
  ctx_index: {
    description:
      'Example: `ctx_index({path:"docs/api.md"})`. Stores content so it can be searched later: a local file or folder (git ignore rules respected), raw text, or a URL, which is fetched and converted to Markdown. Then use ctx_search instead of reading the content again.',
    inputSchema: {
      type: "object",
      properties: { path: str("File or folder in the project"), content: str("Raw text to store"), url: str("http(s) page to fetch"), source: str("Label to store it under") },
      additionalProperties: false,
    },
  },
  ctx_search: {
    description:
      'Example: `ctx_search({queries:["auth middleware"]})`. Searches content stored with ctx_index and earlier sandbox output in this project. Pass several queries in one call. `scope`: worktree (default), project, or session. ' +
      '`sort:"timeline"` gives oldest-first order, paged with `after`; `offset` pages relevance order. Set `source` with queries `[""]` to read that source whole, in order.',
    inputSchema: {
      type: "object",
      properties: {
        queries: { type: "array", items: { type: "string" } },
        scope: { type: "string", enum: SCOPES },
        source: { type: "string" },
        offset: { type: "number" },
        sort: { type: "string", enum: ["relevance", "timeline"] },
        after: { type: ["string", "number"] },
      },
      required: ["queries"],
      additionalProperties: false,
    },
  },
  ctx_resume: {
    description:
      "Example: `ctx_resume({})`. Returns a summary of up to 2 KB for this session: recent user requests, files changed, open errors, what was indexed. A row that does not fit is a pointer line; call `ctx_resume({seq:N})` to read it. Use it after the conversation was compacted or resumed.",
    inputSchema: { type: "object", properties: { session: { type: "string" }, seq: { type: "number" } }, additionalProperties: false },
  },
  ctx_stats: {
    description: "Example: `ctx_stats({})`. Reports the bytes kept out of the chat, for this session and the project. Show the text block to the user unchanged.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  ctx_doctor: {
    description: "Example: `ctx_doctor({})`. Checks this install: Node, node:sqlite and FTS5, the project database, runtimes on PATH, and whether hooks have reported in. Read-only.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  ctx_purge: {
    description: 'Example: `ctx_purge({source:"old-docs"})`. Deletes stored data: one session, one indexed source, or everything for this project (`project:true`). This cannot be undone; use it only when the user asks.',
    inputSchema: { type: "object", properties: { session: { type: "string" }, source: { type: "string" }, project: { type: "boolean" } }, additionalProperties: false },
  },
};

export function toolList() {
  return TOOL_ORDER.map((name) => ({ name, ...TOOLS[name] }));
}

function checkInput(name, input) {
  const schema = TOOLS[name].inputSchema;
  for (const k of Object.keys(input)) if (!(k in schema.properties)) return `UNKNOWN_FIELD: ${name} has no input "${k}"`;
  for (const k of schema.required ?? []) if (input[k] === undefined) return `MISSING_FIELD: ${name} needs "${k}"`;
  return null;
}

// ---------- helpers ----------

const slug = (s) => String(s).replace(/\s+/g, " ").trim().slice(0, 60);

/** Path relative to the project with forward slashes on every OS. */
function relLabel(project, abs) {
  const rel = path.relative(project.root, abs);
  return (rel.startsWith("..") || path.isAbsolute(rel) ? abs : rel).split(path.sep).join("/");
}

function inProject(project, abs) {
  return [project.root, project.worktree].some((r) => abs === r || abs.startsWith(r + path.sep));
}

function looksBinary(buf) {
  return buf.subarray(0, 8000).includes(0);
}

/** A window of at most `max` bytes around the lines that match the query best. */
export function snippet(body, query, max = SNIPPET_MAX_BYTES) {
  const trimmed = body.trim();
  if (/^(```|~~~)/.test(trimmed) && bytes(trimmed) <= CODE_SNIPPET_MAX_BYTES) return trimmed;
  if (bytes(trimmed) <= max) return trimmed;
  const ws = words(query).map((w) => w.slice(0, Math.max(3, Math.min(w.length, 6))));
  const lines = trimmed.split("\n");
  let best = 0;
  let bestScore = -1;
  lines.forEach((l, i) => {
    const low = l.toLowerCase();
    const s = ws.reduce((n, w) => n + (low.includes(w) ? 1 : 0), 0);
    if (s > bestScore) { best = i; bestScore = s; }
  });
  let lo = best;
  let hi = best;
  let size = bytes(lines[best]);
  if (size > max) return cutBytes(lines[best], max - 4) + " …";
  for (;;) {
    const canDown = hi + 1 < lines.length && size + bytes(lines[hi + 1]) + 1 <= max - 4;
    const canUp = lo > 0 && size + bytes(lines[lo - 1]) + 1 <= max - 4;
    if (!canDown && !canUp) break;
    if (canDown) size += bytes(lines[++hi]) + 1;
    if (canUp && lo > 0 && size + bytes(lines[lo - 1]) + 1 <= max - 4) size += bytes(lines[--lo]) + 1;
  }
  return (lo > 0 ? "… " : "") + lines.slice(lo, hi + 1).join("\n") + (hi < lines.length - 1 ? " …" : "");
}

function hitText(h, query) {
  const where = h.title ? `${h.label} › ${h.title}` : h.label;
  return `[${where}]\n${snippet(h.body, query)}`;
}

/** Whole chunks of one source that best match the intent, in reading order, within the budget. */
function pickForIntent(store, ctx, label, intent, budget) {
  const hits = store.search(intent, { scope: "project", ctx, source: label, limit: 50 }).filter((h) => h.label === label);
  const picked = [];
  let used = 0;
  for (const h of hits) {
    const s = snippet(h.body, intent);
    if (used + bytes(s) + 1 > budget) continue; // a smaller one may still fit
    picked.push({ id: h.id, s });
    used += bytes(s) + 1;
  }
  return picked.sort((a, b) => a.id - b.id).map((p) => p.s);
}

function headTail(text, budget) {
  const half = Math.floor(budget / 2);
  const lines = text.split("\n");
  const head = [];
  let n = 0;
  for (const l of lines) { if (n + bytes(l) + 1 > half) break; head.push(l); n += bytes(l) + 1; }
  const tail = [];
  n = 0;
  for (let i = lines.length - 1; i >= head.length; i--) { if (n + bytes(lines[i]) + 1 > half) break; tail.unshift(lines[i]); n += bytes(lines[i]) + 1; }
  const skipped = lines.length - head.length - tail.length;
  return [...head, `… ${skipped} lines not shown …`, ...tail].join("\n");
}

// ---------- handlers ----------

export function makeTools(ctx) {
  // ctx: { store, project, session(): string }
  const { store, project } = ctx;
  const sctx = () => ({ session: ctx.session(), worktree: project.worktree });
  const log = (e) => {
    const session = ctx.session();
    store.logEvent({ session, turn: store.currentTurn(session), ...e });
  };

  const handlers = {
    async ctx_execute({ language, code, file, intent, timeoutMs, diff = true }, signal) {
      if (!LANGUAGES.includes(language)) return { isError: true, text: `Unknown language "${language}". Use one of: ${LANGUAGES.join(", ")}.` };
      const env = {};
      if (file !== undefined) {
        const abs = path.resolve(project.worktree, file);
        if (!inProject(project, abs)) return { isError: true, text: `file must be inside the project (${project.root}); got ${abs}` };
        if (!existsSync(abs)) return { isError: true, text: `file not found: ${abs}` };
        env.CTX_FILE = abs;
      }
      const r = await runCode({ language, code, cwd: project.worktree, timeoutMs: timeoutMs ?? EXEC_TIMEOUT_MS, env, signal });
      if (r.error) return { isError: true, text: r.error };
      const output = r.stdout + (r.stderr.trim() ? (r.stdout && !r.stdout.endsWith("\n") ? "\n" : "") + "[stderr]\n" + r.stderr : "");
      const raw = bytes(output);
      const head = `exit ${r.exitCode}${r.timedOut ? " (timed out, process tree killed)" : ""} · ${raw} B`;

      // Rerun diff: compare with this code's last run in this worktree, then remember this run.
      const key = commandKey(`execute:${language}`, (file ?? "") + "\n" + code);
      const prev = diff ? store.lastRun(key, project.worktree) : null;
      if (!r.timedOut) store.saveRun({ key, worktree: project.worktree, command: `${language}: ${slug(code)}`, output: storable(output), exitCode: r.exitCode });

      let text;
      const label = `execute:${intent ? slug(intent) : sha16(code).slice(0, 8)}`;
      const view = raw > REPLACE_TRIGGER_BYTES && prev ? rerunView(prev, { output, exitCode: r.exitCode }, { label }) : null;
      if (view) {
        store.addSource({ label, session: sctx().session, worktree: project.worktree, chunks: chunkDocument(output, label) });
        text = `${head}\n${view}`;
      } else if (raw <= OUTPUT_CAP && !(intent && raw > REPLACE_TRIGGER_BYTES)) {
        text = output === "" ? head : `${head}\n${output}`;
      } else {
        const chunks = chunkDocument(output, label);
        store.addSource({ label, session: sctx().session, worktree: project.worktree, chunks });
        const shown = intent ? pickForIntent(store, sctx(), label, intent, EXEC_RETURN_BYTES) : [];
        const body = shown.length ? shown.join("\n…\n") : headTail(output, EXEC_RETURN_BYTES);
        text = `${head}, indexed as "${label}" (${chunks.length} chunks)\n${body}\nMore: ctx_search({queries:["…"], source:${JSON.stringify(label)}})`;
      }
      const firstErr = r.stderr.trim().split("\n")[0] ?? "";
      log({ kind: "cmd", tool: "ctx_execute", path: file ?? null, text: `${language}: ${slug(code)}${r.exitCode ? " → " + slug(firstErr) : ""}`, rawBytes: raw, returnedBytes: bytes(text), exitCode: r.exitCode });
      return { text, isError: r.exitCode !== 0 && raw === 0 };
    },

    async ctx_batch({ commands, queries, timeoutMs }, signal) {
      if (!Array.isArray(commands) || commands.length === 0) return { isError: true, text: "commands must be a non-empty array" };
      const id = sha16(JSON.stringify(commands) + Date.now()).slice(0, 6);
      const prefix = `batch:${id}`;
      let raw = 0;
      const ran = [];
      for (const [i, c] of commands.entries()) {
        const command = typeof c === "string" ? c : c.command;
        const label = `${prefix}#${i + 1} ${slug(typeof c === "string" ? c : c.label ?? c.command)}`;
        const r = await runCode({ language: "shell", code: command, cwd: project.worktree, timeoutMs: timeoutMs ?? EXEC_TIMEOUT_MS, signal });
        const out = r.error ? r.error : r.stdout + (r.stderr.trim() ? "\n[stderr]\n" + r.stderr : "");
        raw += bytes(out);
        const key = commandKey("shell", command);
        const prev = store.lastRun(key, project.worktree);
        let since = "";
        if (prev) {
          const d = diffOutputs(prev.output, out);
          since = d.added.length + d.removed.length === 0 ? ", unchanged since last run" : `, +${d.added.length} -${d.removed.length} lines since last run`;
        }
        if (!r.error && !r.timedOut) store.saveRun({ key, worktree: project.worktree, command: slug(command), output: storable(out), exitCode: r.exitCode });
        store.addSource({ label, session: sctx().session, worktree: project.worktree, chunks: chunkDocument(out, label).length ? chunkDocument(out, label) : [{ title: "", body: "(no output)" }] });
        ran.push(`${label}: exit ${r.exitCode ?? "?"}, ${bytes(out)} B${since}`);
      }
      const parts = [];
      let used = 0;
      const perQuery = Math.floor((OUTPUT_CAP - 600) / Math.max(1, queries.length));
      for (const q of queries) {
        const hits = store.search(q, { scope: "project", ctx: sctx(), source: prefix, limit: 10 });
        const sec = [`## ${q}`];
        let qUsed = 0;
        for (const h of hits.slice(0, 3)) {
          const t = hitText(h, q);
          if (qUsed + bytes(t) > perQuery) break;
          sec.push(t);
          qUsed += bytes(t);
        }
        if (sec.length === 1) sec.push("(no match)");
        parts.push(sec.join("\n"));
        used += qUsed;
      }
      const text = `${parts.join("\n\n")}\n\n${ran.join("\n")}\nRan ${commands.length} commands, ${raw} B indexed under "${prefix}"; ctx_search({queries:[…], source:"${prefix}"}) for more.`;
      log({ kind: "cmd", tool: "ctx_batch", text: `batch of ${commands.length}: ${slug(ran.join("; "))}`, rawBytes: raw, returnedBytes: bytes(text), exitCode: 0 });
      return { text };
    },

    async ctx_index({ path: p, content, url, source }, signal) {
      const given = [p, content, url].filter((x) => x !== undefined).length;
      if (given !== 1) return { isError: true, text: "Give exactly one of path, content, url." };
      const done = [];
      const add = (label, text) => {
        const chunks = chunkDocument(text, label);
        if (!chunks.length) return;
        store.addSource({ label, session: sctx().session, worktree: project.worktree, chunks });
        done.push({ label, chunks: chunks.length, bytes: bytes(text) });
      };
      if (content !== undefined) add(source ?? `content:${sha16(content).slice(0, 8)}`, content);
      if (url !== undefined) {
        try {
          const r = await safeFetch(url, { signal });
          if (r.status >= 400) return { isError: true, text: `HTTP ${r.status} for ${r.url}` };
          add(source ?? r.url, r.text);
        } catch (e) {
          return { isError: true, text: `Could not fetch ${url}: ${e.message}` };
        }
      }
      if (p !== undefined) {
        const abs = path.resolve(project.worktree, p);
        if (!existsSync(abs)) return { isError: true, text: `Not found: ${abs}` };
        const files = statSync(abs).isDirectory() ? listFiles(abs) : [abs];
        for (const f of files) {
          let buf;
          try { buf = readFileSync(f); } catch { continue; }
          if (buf.length > INDEX_FILE_MAX_BYTES || looksBinary(buf)) continue;
          add(files.length === 1 && source ? source : relLabel(project, f), buf.toString("utf8"));
        }
      }
      if (!done.length) return { text: "Nothing to index (empty, binary or ignored)." };
      const total = done.reduce((n, d) => n + d.chunks, 0);
      log({ kind: "index", tool: "ctx_index", path: p ?? url ?? null, text: `indexed ${done.length === 1 ? done[0].label : done.length + " sources"} (${total} chunks)`, rawBytes: done.reduce((n, d) => n + d.bytes, 0) });
      const list = done.slice(0, 20).map((d) => `- ${d.label}: ${d.chunks} chunks, ${d.bytes} B`);
      if (done.length > 20) list.push(`- … and ${done.length - 20} more`);
      const text = `Indexed ${done.length} source(s), ${total} chunks.\n${list.join("\n")}`;
      return { text };
    },

    async ctx_search({ queries, scope = "worktree", source, offset = 0, sort = "relevance", after }) {
      if (!Array.isArray(queries) || queries.length === 0) return { isError: true, text: "queries must be a non-empty array" };
      if (!SCOPES.includes(scope)) return { isError: true, text: `scope must be one of ${SCOPES.join(", ")}` };
      const c = sctx();
      const out = [];
      for (const q of queries) {
        if (sort === "timeline" || (q.trim() === "" && source)) {
          out.push(readTimeline(q, { scope, source, after, c }));
          continue;
        }
        let hits = store.search(q, { scope, ctx: c, source });
        let note = "";
        if (hits.length === 0) {
          const fix = store.spellFix(q);
          if (fix) {
            hits = store.search(fix, { scope, ctx: c, source });
            if (hits.length) note = ` (no match for "${q}"; showing "${fix}")`;
          }
        }
        if (hits.length === 0) {
          out.push(`## ${q}\nNo match in scope "${scope}"${source ? ` for source "${source}"` : ""} (${store.sources(c, scope).length} sources indexed).${scope !== "project" ? ' Try scope:"project".' : ""}`);
          continue;
        }
        const page = hits.slice(offset, offset + SEARCH_REPLY_HITS);
        const sec = [`## ${q}${note}`, ...page.map((h) => hitText(h, q))];
        if (hits.length > offset + SEARCH_REPLY_HITS) sec.push(`More: ctx_search({queries:[${JSON.stringify(q)}], offset:${offset + SEARCH_REPLY_HITS}${scope !== "worktree" ? `, scope:"${scope}"` : ""}})`);
        out.push(sec.join("\n\n"));
      }
      let text = out.join("\n\n");
      if (bytes(text) > OUTPUT_CAP) text = cutBytes(text, OUTPUT_CAP - 40) + "\n… (cut at the reply cap)";
      return { text };
    },

    async ctx_resume({ session, seq }) {
      if (seq !== undefined) {
        const e = store.event(seq);
        return e ? { text: `seq ${e.seq} · ${e.kind} · turn ${e.turn}${e.tool ? " · " + e.tool : ""}${e.path ? " · " + e.path : ""}\n${e.text ?? ""}` } : { isError: true, text: `No row ${seq}` };
      }
      const s = session ?? ctx.session();
      const block = buildState(store.events(s));
      return { text: block || "No journal rows for this session yet." };
    },

    async ctx_stats() {
      const st = store.stats(ctx.session());
      const row = (name, r) => {
        const saved = r.raw > 0 ? Math.max(0, 1 - r.returned / r.raw) : 0;
        const bar = "█".repeat(Math.round(saved * 20)).padEnd(20, "░");
        return `${name.padEnd(8)} ${bar} ${(saved * 100).toFixed(1).padStart(5)}% kept out · ${fmt(r.raw)} raw → ${fmt(r.returned)} returned · ${r.calls} calls`;
      };
      const text = ["```", `context-mode-replica ${VERSION}`, row("session", st.session), row("project", st.project), "```"].join("\n");
      return { text };
    },

    async ctx_doctor() {
      const rows = [];
      const check = (name, ok, detail) => rows.push(`| ${name} | ${ok ? "PASS" : "FAIL"} | ${detail} |`);
      const [maj, min] = process.versions.node.split(".").map(Number);
      check("Node", maj > 22 || (maj === 22 && min >= 5), `v${process.versions.node} (needs 22.5+ for node:sqlite)`);
      try {
        const ok = store.db.prepare("PRAGMA quick_check").get();
        check("Database", Object.values(ok)[0] === "ok", project.dbPath);
      } catch (e) {
        check("Database", false, `${project.dbPath}: ${e.message}`);
      }
      check("FTS5", true, "porter and trigram tables open");
      check("Project", true, `root ${project.root}, worktree ${project.worktree}`);
      const rts = LANGUAGES.map((l) => `${l}${findRuntime(l) ? "" : " (missing)"}`);
      check("Runtimes", !!findRuntime("shell"), rts.join(", "));
      const hookAt = store.getMeta("last_hook_at");
      check("Hooks", hookAt !== null, hookAt ? `last hook event ${new Date(Number(hookAt)).toISOString()}` : "no hook has reported yet; install the plugin's hooks (see README)");
      check("Index", true, `${store.sources(sctx(), "project").length} sources stored`);
      return { text: ["| Check | Result | Detail |", "|---|---|---|", ...rows].join("\n") };
    },

    async ctx_purge({ session, source, project: all }) {
      if (session === undefined && source === undefined && all !== true) return { isError: true, text: "Give one of session, source, or project:true." };
      const r = store.purge({ session, source, all: all === true });
      return { text: `Deleted ${r.sources} sources, ${r.chunks} chunks, ${r.events} journal rows.` };
    },
  };

  function readTimeline(q, { scope, source, after, c }) {
    let cur = { ms: 0, id: 0 };
    if (after !== undefined) {
      const [ms, id] = String(after).split(":").map(Number);
      cur = { ms: ms || 0, id: id || 0 };
    }
    const rows = store.timeline(q.trim() || null, { scope, ctx: c, source, after: cur, limit: 201 });
    const out = [`## ${q || source} (timeline)`];
    let used = 0;
    let last = null;
    let shown = 0;
    for (const r of rows.slice(0, 200)) {
      const t = `[${new Date(r.created_at).toISOString()} · ${r.label}${r.title ? " › " + r.title : ""}]\n${r.body}`;
      if (shown > 0 && used + bytes(t) > OUTPUT_CAP - 300) break;
      out.push(bytes(t) > OUTPUT_CAP - 300 ? cutBytes(t, OUTPUT_CAP - 340) + " …" : t);
      used += bytes(t);
      last = r;
      shown++;
    }
    if (shown === 0) out.push("(nothing)");
    else if (shown < rows.length) out.push(`More: ctx_search({queries:[${JSON.stringify(q)}]${source ? `, source:${JSON.stringify(source)}` : ""}, sort:"timeline", after:"${last.created_at}:${last.id}"})`);
    return out.join("\n\n");
  }

  function listFiles(dir) {
    const r = spawnSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { cwd: dir, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    if (r.status === 0) return r.stdout.split("\0").filter(Boolean).slice(0, INDEX_WALK_MAX_FILES).map((f) => path.join(dir, f));
    const out = [];
    const SKIP = new Set([".git", "node_modules", "dist", "build", ".next", ".venv", "__pycache__", "target"]);
    const walk = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (out.length >= INDEX_WALK_MAX_FILES) return;
        if (SKIP.has(e.name)) continue;
        const f = path.join(d, e.name);
        if (e.isDirectory()) walk(f);
        else if (e.isFile()) out.push(f);
      }
    };
    walk(dir);
    return out;
  }

  return {
    async call(name, input = {}, signal) {
      if (!handlers[name]) return { isError: true, text: `Unknown tool ${name}` };
      const bad = checkInput(name, input);
      if (bad) return { isError: true, text: bad };
      try {
        return await handlers[name](input, signal);
      } catch (e) {
        return { isError: true, text: `${name} failed: ${e?.message ?? e}` };
      }
    },
  };
}

function fmt(n) {
  return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? (n / 1024).toFixed(1) + " KB" : n + " B";
}
