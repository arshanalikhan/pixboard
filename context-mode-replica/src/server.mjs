// MCP server over stdio: newline-delimited JSON-RPC 2.0, no SDK needed.
import { createInterface } from "node:readline";
import { VERSION } from "./constants.mjs";
import { resolveProject } from "./project.mjs";
import { openStore } from "./store.mjs";
import { makeTools, toolList } from "./tools.mjs";

export const INSTRUCTIONS = [
  "context-mode keeps large output out of the conversation.",
  "When a step counts, sums, filters or finds something in over about 20 lines of data (logs, test or build output, big JSON or CSV, long files, web pages), use ctx_execute and print only the answer, not a raw Bash or Read result.",
  "A large tool result is indexed and cut to its best-matching parts; ctx_search finds the rest. A large file's Read is denied: use offset and limit, or ctx_execute with file set. Use normal tools for small output and edits.",
].join("\n\n");

const SUPPORTED = ["2025-06-18", "2025-03-26", "2024-11-05"];

export function startServer({ input = process.stdin, output = process.stdout, cwd = process.cwd(), env = process.env } = {}) {
  const project = resolveProject(cwd, env);
  const store = openStore(project.dbPath);
  const fallback = `mcp-${process.pid}-${Date.now()}`;
  const session = () => env.CLAUDE_SESSION_ID || store.getMeta("current_session") || fallback;
  const tools = makeTools({ store, project, session });
  const running = new Map();

  const send = (msg) => output.write(JSON.stringify(msg) + "\n");
  const reply = (id, result) => send({ jsonrpc: "2.0", id, result });
  const fail = (id, code, message) => send({ jsonrpc: "2.0", id, error: { code, message } });

  async function handle(msg) {
    const { id, method, params = {} } = msg;
    switch (method) {
      case "initialize": {
        const v = SUPPORTED.includes(params.protocolVersion) ? params.protocolVersion : SUPPORTED[0];
        return reply(id, { protocolVersion: v, capabilities: { tools: { listChanged: false } }, serverInfo: { name: "context-mode-replica", version: VERSION }, instructions: INSTRUCTIONS });
      }
      case "ping":
        return reply(id, {});
      case "tools/list":
        return reply(id, { tools: toolList() });
      case "tools/call": {
        const ac = new AbortController();
        running.set(id, ac);
        try {
          const r = await tools.call(params.name, params.arguments ?? {}, ac.signal);
          return reply(id, { content: [{ type: "text", text: r.text }], isError: !!r.isError });
        } finally {
          running.delete(id);
        }
      }
      case "notifications/cancelled":
        running.get(params.requestId)?.abort();
        return;
      default:
        if (id !== undefined && !String(method).startsWith("notifications/")) fail(id, -32601, `Method not found: ${method}`);
    }
  }

  const rl = createInterface({ input, crlfDelay: Infinity });
  rl.on("line", (line) => {
    if (!line.trim()) return;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return fail(null, -32700, "Parse error");
    }
    for (const m of Array.isArray(msg) ? msg : [msg]) handle(m).catch((e) => m.id !== undefined && fail(m.id, -32603, String(e?.message ?? e)));
  });
  rl.on("close", () => {
    for (const ac of running.values()) ac.abort();
    store.close();
  });
  return { project, store };
}
