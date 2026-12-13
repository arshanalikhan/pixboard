import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { handleHook } from "../src/hook.mjs";
import { sandboxProject } from "./helpers.mjs";

test("PreToolUse denies a whole-file Read of a big file and allows a ranged one", (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const f = path.join(p.dir, "big.log");
  writeFileSync(f, "x".repeat(20000));
  const deny = JSON.parse(handleHook({ hook_event_name: "PreToolUse", session_id: "h1", cwd: p.dir, tool_name: "Read", tool_input: { file_path: f } }, p.env));
  assert.equal(deny.hookSpecificOutput.permissionDecision, "deny");
  assert.match(deny.hookSpecificOutput.permissionDecisionReason, /20000 bytes/);
  assert.equal(handleHook({ hook_event_name: "PreToolUse", session_id: "h1", cwd: p.dir, tool_name: "Read", tool_input: { file_path: f, offset: 1, limit: 10 } }, p.env), "");
});

test("PostToolUse replaces big Bash output with matching chunks in Bash's own shape", (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  handleHook({ hook_event_name: "UserPromptSubmit", session_id: "h1", cwd: p.dir, prompt: "why did the tests fail?" }, p.env);
  const lines = Array.from({ length: 1500 }, (_, i) => (i === 900 ? "FAIL test/auth.test.js expected 200 got 500" : `PASS test/case${i}.test.js`));
  const resp = { stdout: lines.join("\n"), stderr: "", interrupted: false, isImage: false };
  const out = JSON.parse(handleHook({ hook_event_name: "PostToolUse", session_id: "h1", cwd: p.dir, tool_name: "Bash", tool_input: { command: "npm test", description: "run tests" }, tool_response: resp }, p.env));
  const upd = out.hookSpecificOutput.updatedToolOutput;
  assert.equal(upd.isImage, false);
  assert.equal(upd.interrupted, false);
  assert.match(upd.stdout, /FAIL test\/auth\.test\.js/);
  assert.ok(upd.stdout.length < 400, `replacement was ${upd.stdout.length} chars`);
  assert.match(upd.stdout, /indexed as "Bash:run tests npm test"/);
});

test("small output passes through untouched", (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const r = handleHook({ hook_event_name: "PostToolUse", session_id: "h1", cwd: p.dir, tool_name: "Bash", tool_input: { command: "ls" }, tool_response: { stdout: "a\nb", stderr: "" } }, p.env);
  assert.equal(r, "");
});

test("SessionStart after compaction carries the state block", (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  writeFileSync(path.join(p.dir, "CLAUDE.md"), "# Rules\n\nAlways run the linter.\n");
  handleHook({ hook_event_name: "UserPromptSubmit", session_id: "h2", cwd: p.dir, prompt: "add a dark mode toggle" }, p.env);
  handleHook({ hook_event_name: "PostToolUse", session_id: "h2", cwd: p.dir, tool_name: "Edit", tool_input: { file_path: "/x/theme.css" }, tool_response: {} }, p.env);
  const out = JSON.parse(handleHook({ hook_event_name: "SessionStart", session_id: "h2", cwd: p.dir, source: "compact" }, p.env));
  const ctx = out.hookSpecificOutput.additionalContext;
  assert.match(ctx, /dark mode toggle/);
  assert.match(ctx, /theme\.css/);
  assert.ok(Buffer.byteLength(ctx) < 4096);
});
