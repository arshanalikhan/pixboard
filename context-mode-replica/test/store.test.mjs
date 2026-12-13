import { test } from "node:test";
import assert from "node:assert/strict";
import { openStore, rankTexts, trigramMatch, wordMatch } from "../src/store.mjs";
import { chunkDocument } from "../src/chunk.mjs";

function seeded() {
  const s = openStore(":memory:");
  const ctx = { session: "s1", worktree: "/w" };
  s.addSource({ label: "auth.md", session: "s1", worktree: "/w", chunks: chunkDocument("# Auth\n\nThe authentication middleware checks JWT tokens.\n\n## Refresh\n\nRefresh tokens rotate every hour.\n", "auth.md") });
  s.addSource({ label: "db.md", session: "s2", worktree: "/other", chunks: [{ title: "", body: "Postgres connection pool size is 20. See src/db/pool.ts for details." }] });
  return { s, ctx };
}

test("match builders quote input so FTS5 syntax cannot break the query", () => {
  assert.equal(wordMatch('foo "bar" OR'), '"foo" OR "bar" OR "or"');
  assert.equal(trigramMatch("src/db/pool.ts a"), '"src/db/pool.ts"');
  assert.equal(wordMatch("  !!  "), null);
});

test("BM25 + trigram fusion finds stemmed words and path fragments", () => {
  const { s, ctx } = seeded();
  const hits = s.search("authenticating tokens", { scope: "project", ctx });
  assert.equal(hits[0].label, "auth.md");
  const path = s.search("db/pool", { scope: "project", ctx });
  assert.equal(path[0].label, "db.md");
});

test("scopes limit what is searched", () => {
  const { s, ctx } = seeded();
  assert.equal(s.search("postgres", { scope: "worktree", ctx }).length, 0);
  assert.equal(s.search("postgres", { scope: "session", ctx }).length, 0);
  assert.equal(s.search("postgres", { scope: "project", ctx }).length, 1);
});

test("spellFix suggests an indexed word", () => {
  const { s } = seeded();
  assert.equal(s.spellFix("postgress"), "postgr");  // Porter stem of postgres
  assert.equal(s.spellFix("tokens"), null);
});

test("re-indexing a label replaces it, purge deletes by source and session", () => {
  const { s, ctx } = seeded();
  s.addSource({ label: "db.md", session: "s2", worktree: "/other", chunks: [{ title: "", body: "MySQL now" }] });
  assert.equal(s.search("postgres", { scope: "project", ctx }).length, 0);
  assert.equal(s.search("mysql", { scope: "project", ctx }).length, 1);
  assert.deepEqual(s.purge({ source: "auth.md" }), { sources: 1, chunks: 2, events: 0 });
  assert.equal(s.search("tokens", { scope: "project", ctx }).length, 0);
});

test("timeline pages by (time, id) without skipping rows that share a timestamp", () => {
  const s = openStore(":memory:");
  const chunks = Array.from({ length: 5 }, (_, i) => ({ title: "", body: `row ${i}` }));
  s.addSource({ label: "t", session: "s", worktree: "/w", chunks, now: 1000 });
  const ctx = { session: "s", worktree: "/w" };
  const first = s.timeline(null, { scope: "project", ctx, limit: 2 });
  const next = s.timeline(null, { scope: "project", ctx, limit: 10, after: { ms: first[1].created_at, id: first[1].id } });
  assert.deepEqual([...first, ...next].map((r) => r.body), ["row 0", "row 1", "row 2", "row 3", "row 4"]);
});

test("rankTexts ranks in memory", () => {
  assert.equal(rankTexts(["apples", "error: build failed", "ok"], "build error")[0], 1);
});
