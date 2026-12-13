import { test } from "node:test";
import assert from "node:assert/strict";
import { bytes, chunkDocument, cutBytes, lineChunks } from "../src/chunk.mjs";

test("lineChunks keeps every byte and respects the size", () => {
  const text = Array.from({ length: 500 }, (_, i) => `line ${i} ${"x".repeat(i % 50)}`).join("\n");
  const chunks = lineChunks(text, 300);
  assert.ok(chunks.every((c) => bytes(c) <= 300));
  assert.equal(chunks.join("\n"), text);
});

test("cutBytes never splits a character", () => {
  const s = "héllo wörld 日本語";
  for (let n = 0; n < bytes(s); n++) assert.ok(bytes(cutBytes(s, n)) <= n);
  assert.equal(cutBytes("日本", 4), "日");
});

test("markdown chunks carry the heading path and keep code blocks whole", () => {
  const md = "# Guide\n\nintro text\n\n## Install\n\nRun this:\n\n```sh\nnpm i foo\nnpm test\n```\n\n## Usage\n\n### Advanced\n\ndeep text\n";
  const chunks = chunkDocument(md, "guide.md", 4096);
  const titles = chunks.map((c) => c.title);
  assert.deepEqual(titles, ["Guide", "Guide > Install", "Guide > Usage", "Guide > Usage > Advanced"]);
  assert.ok(chunks[1].body.includes("```sh\nnpm i foo\nnpm test\n```"));
});

test("a code block too big for one chunk repeats its fence in each piece", () => {
  const code = Array.from({ length: 200 }, (_, i) => `console.log(${i});`).join("\n");
  const md = "# Big\n\n```js\n" + code + "\n```\n";
  const chunks = chunkDocument(md, "big.md", 512);
  assert.ok(chunks.length > 2);
  for (const c of chunks) {
    assert.ok(bytes(c.body) <= 512, `chunk of ${bytes(c.body)} B`);
    if (c.body.includes("console.log")) assert.match(c.body, /```js[\s\S]*```/);
  }
});
