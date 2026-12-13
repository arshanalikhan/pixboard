import { test } from "node:test";
import assert from "node:assert/strict";
import { commandKey, diffOutputs, normalizeLine, rerunView } from "../src/rerun.mjs";
import { handleHook } from "../src/hook.mjs";
import { sandboxProject } from "./helpers.mjs";

const suite = (fails, ms) =>
  Array.from({ length: 400 }, (_, i) => (fails.includes(i) ? `✗ test ${i} FAILED expected 200 got 500 (${ms + i}ms)` : `✓ test ${i} passed (${ms + i}ms)`)).join("\n") +
  `\nTests: ${fails.length} failed, ${400 - fails.length} passed\nDone at 2026-12-13T10:${String(ms % 60).padStart(2, "0")}:00Z`;

test("command keys ignore whitespace differences only", () => {
  assert.equal(commandKey("shell", "npm  test\n"), commandKey("shell", "npm test"));
  assert.notEqual(commandKey("shell", "npm test"), commandKey("shell", "npm run test"));
});

test("timings, timestamps, colours and addresses are not changes", () => {
  assert.equal(normalizeLine("\x1b[32m✓ ok (12ms)\x1b[0m at 10:01:02"), normalizeLine("✓ ok (97ms) at 11:22:33"));
  assert.equal(normalizeLine("obj at 0xdeadbeef42"), normalizeLine("obj at 0x1234567890"));
  const d = diffOutputs(suite([3], 10), suite([3], 70));
  assert.deepEqual([d.added.length, d.removed.length], [0, 0]);
});

test("the view names fixed and new failures and hides unchanged lines", () => {
  const prev = { output: suite([3, 7], 10), exit_code: 1, created_at: 0 };
  const view = rerunView(prev, { output: suite([7, 99], 40), exitCode: 1 }, { now: 120_000, label: "x" });
  assert.match(view, /Same command as 2 min ago \(exit 1 again\)/);
  assert.match(view, /- ✗ test 3 FAILED/);
  assert.match(view, /\+ ✗ test 99 FAILED/);
  assert.match(view, /\+ ✓ test 3 passed/);
  assert.match(view, /1 problem line gone, 1 new problem line\./); // test 3 fixed, test 99 broke; the summary count is the same
  assert.doesNotMatch(view, /test 7 FAILED/); // still failing, unchanged: hidden
  assert.ok(view.length < 1600);
});

test("an identical rerun says so; a mostly different output gets no diff", () => {
  const prev = { output: suite([1], 5), exit_code: 0, created_at: 0 };
  assert.match(rerunView(prev, { output: suite([1], 9), exitCode: 0 }, { now: 5000 }), /Output is unchanged/);
  const other = Array.from({ length: 400 }, (_, i) => `row ${i * 7919}`).join("\n");
  assert.equal(rerunView(prev, { output: other, exitCode: 0 }), null);
  assert.equal(rerunView(null, { output: other, exitCode: 0 }), null);
});

test("ctx_execute shows only the change on a rerun, and diff:false turns it off", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const code = "const fs=require('fs');const f='state.txt';const n=fs.existsSync(f)?+fs.readFileSync(f,'utf8'):0;fs.writeFileSync(f,String(n+1));" +
    "for(let i=0;i<500;i++)console.log(i===n*100+5?'FAIL case '+i:'pass case '+i+' ('+(Date.now()%97)+'ms)');";
  const js = code.replace("const fs=require('fs')", "import fs from 'node:fs'");
  const first = await p.tools.call("ctx_execute", { language: "javascript", code: js });
  assert.doesNotMatch(first.text, /Same command/);
  const second = await p.tools.call("ctx_execute", { language: "javascript", code: js });
  assert.match(second.text, /Same command as .* \(exit 0 again\)\. 2 lines added, 2 removed/);
  assert.match(second.text, /- FAIL case 5\n/);
  assert.match(second.text, /\+ FAIL case 105\n/);
  const third = await p.tools.call("ctx_execute", { language: "javascript", code: js, diff: false });
  assert.doesNotMatch(third.text, /Same command/);
});

test("the Bash hook replaces a rerun's output with the diff", (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const ev = (stdout) => ({ hook_event_name: "PostToolUse", session_id: "r1", cwd: p.dir, tool_name: "Bash", tool_input: { command: "npm test" }, tool_response: { stdout, stderr: "", interrupted: false } });
  const first = JSON.parse(handleHook(ev(suite([3], 10)), p.env)).hookSpecificOutput.updatedToolOutput.stdout;
  assert.doesNotMatch(first, /Same command/);
  const second = JSON.parse(handleHook(ev(suite([], 30)), p.env)).hookSpecificOutput.updatedToolOutput.stdout;
  assert.match(second, /^Same command as \d+s ago\. 2 lines added, 2 removed/);
  assert.match(second, /- ✗ test 3 FAILED/);
  assert.match(second, /\+ Tests: 0 failed, 400 passed/);
});

test("ctx_batch notes what changed since the last run of each command", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const commands = ["seq 1 50", "date +%N"];
  await p.tools.call("ctx_batch", { commands, queries: ["1"] });
  const r = await p.tools.call("ctx_batch", { commands, queries: ["1"] });
  assert.match(r.text, /#1 seq 1 50: exit 0, \d+ B, unchanged since last run/);
  assert.match(r.text, /#2 date \+%N: exit 0, \d+ B, \+1 -1 lines since last run/);
});
