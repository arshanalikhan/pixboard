import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { sandboxProject } from "./helpers.mjs";

test("ctx_execute returns small output as is", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const r = await p.tools.call("ctx_execute", { language: "javascript", code: "console.log(6 * 7)" });
  assert.equal(r.text, "exit 0 · 3 B\n42\n");
  const sh = await p.tools.call("ctx_execute", { language: "shell", code: "pwd" });
  assert.ok(sh.text.includes(p.dir));
});

test("ctx_execute indexes large output and returns only the parts matching the intent", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const code = "for (let i = 0; i < 3000; i++) console.log(i === 2222 ? 'FATAL disk quota exceeded on /var' : 'INFO request ' + i + ' ok');";
  const r = await p.tools.call("ctx_execute", { language: "javascript", code, intent: "fatal disk quota" });
  assert.ok(r.text.length < 3000, `reply was ${r.text.length} chars`);
  assert.match(r.text, /FATAL disk quota exceeded/);
  assert.match(r.text, /indexed as "execute:fatal disk quota"/);
  const s = await p.tools.call("ctx_search", { queries: ["request 2999"], source: "execute:fatal disk quota" });
  assert.match(s.text, /request 2999 ok/);
});

test("ctx_execute passes a project file in CTX_FILE and refuses files outside the project", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  writeFileSync(path.join(p.dir, "data.csv"), "a,b\n1,2\n3,4\n");
  const r = await p.tools.call("ctx_execute", { language: "python", file: "data.csv", code: "import os\nprint(len(open(os.environ['CTX_FILE']).read().splitlines()))" });
  assert.match(r.text, /\n3\n$/);
  const bad = await p.tools.call("ctx_execute", { language: "shell", file: "/etc/passwd", code: "true" });
  assert.equal(bad.isError, true);
});

test("ctx_execute kills the whole process tree on timeout", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const started = Date.now();
  const r = await p.tools.call("ctx_execute", { language: "shell", code: "sleep 30 & sleep 30; echo never", timeoutMs: 300 });
  assert.match(r.text, /timed out/);
  assert.ok(Date.now() - started < 5000);
});

test("unknown input fields are rejected", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const r = await p.tools.call("ctx_search", { queries: ["x"], bogus: 1 });
  assert.equal(r.isError, true);
  assert.match(r.text, /UNKNOWN_FIELD/);
});

test("ctx_batch runs commands, indexes them, and answers the queries", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const r = await p.tools.call("ctx_batch", {
    commands: ["seq 1 2000 | sed 's/^/build step /'; echo 'warning: deprecated api used in parser.ts'", { label: "versions", command: "echo node $(node --version)" }],
    queries: ["deprecated warning", "node version"],
  });
  assert.match(r.text, /deprecated api used in parser\.ts/);
  assert.match(r.text, /node v\d+/);
  assert.ok(r.text.length < 6000);
});

test("ctx_index a folder respects .gitignore; ctx_search finds by heading", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  writeFileSync(path.join(p.dir, ".gitignore"), "secret.txt\n");
  writeFileSync(path.join(p.dir, "secret.txt"), "hidden password");
  writeFileSync(path.join(p.dir, "README.md"), "# Proj\n\n## Deploy\n\nPush to the staging branch to deploy.\n");
  const r = await p.tools.call("ctx_index", { path: "." });
  assert.match(r.text, /README\.md/);
  assert.doesNotMatch(r.text, /secret\.txt/);
  const s = await p.tools.call("ctx_search", { queries: ["deploying staging"] });
  assert.match(s.text, /\[README\.md › Proj > Deploy\]/);
  const none = await p.tools.call("ctx_search", { queries: ["password"] });
  assert.match(none.text, /No match/);
});

test("ctx_search reads a whole source in order and pages with More", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const big = Array.from({ length: 2000 }, (_, i) => `entry ${i}`).join("\n");
  await p.tools.call("ctx_index", { content: big, source: "log" });
  const r = await p.tools.call("ctx_search", { queries: [""], source: "log" });
  assert.match(r.text, /entry 0\n/);
  assert.match(r.text, /More: .*after:"\d+:\d+"/);
});

test("ctx_stats and ctx_resume reflect the journal; ctx_purge clears a session", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  await p.tools.call("ctx_execute", { language: "javascript", code: "for (let i=0;i<4000;i++) console.log('x'.repeat(20))", intent: "summary" });
  await p.tools.call("ctx_execute", { language: "shell", code: "echo boom >&2; exit 3" });
  const st = await p.tools.call("ctx_stats", {});
  assert.match(st.text, /session .* kept out/);
  const rs = await p.tools.call("ctx_resume", {});
  assert.match(rs.text, /Open errors/);
  assert.match(rs.text, /boom/);
  const pg = await p.tools.call("ctx_purge", { session: "s1" });
  assert.match(pg.text, /journal rows/);
  assert.match((await p.tools.call("ctx_resume", {})).text, /No journal rows/);
});

test("ctx_doctor reports a table", async (t) => {
  const p = sandboxProject();
  t.after(p.cleanup);
  const r = await p.tools.call("ctx_doctor", {});
  assert.match(r.text, /\| Node \| PASS/);
  assert.match(r.text, /\| Database \| PASS/);
});
