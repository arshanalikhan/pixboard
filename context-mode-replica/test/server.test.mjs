import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { sandboxProject } from "./helpers.mjs";

const BIN = fileURLToPath(new URL("../bin/context-mode-replica.mjs", import.meta.url));

test("MCP over stdio: initialize, list the tools, call one", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const child = spawn(process.execPath, ["--no-warnings", BIN, "serve"], { cwd: p.dir, env: p.env, stdio: ["pipe", "pipe", "pipe"] });
  t.after(() => child.kill());
  const pending = new Map();
  let buf = "";
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const msg = JSON.parse(buf.slice(0, i));
      buf = buf.slice(i + 1);
      pending.get(msg.id)?.(msg);
    }
  });
  let n = 0;
  const rpc = (method, params) => new Promise((res) => { const id = ++n; pending.set(id, res); child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n"); });

  const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } });
  assert.equal(init.result.serverInfo.name, "context-mode-replica");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  const list = await rpc("tools/list", {});
  assert.deepEqual(list.result.tools.map((x) => x.name), ["ctx_execute", "ctx_batch", "ctx_index", "ctx_search", "ctx_resume", "ctx_stats", "ctx_doctor", "ctx_purge"]);
  const call = await rpc("tools/call", { name: "ctx_execute", arguments: { language: "shell", code: "echo hello" } });
  assert.equal(call.result.content[0].text, "exit 0 · 6 B\nhello\n");
  const bad = await rpc("nope", {});
  assert.equal(bad.error.code, -32601);
});
