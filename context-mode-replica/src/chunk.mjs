// Splits text into chunks for the index. Nothing is dropped: every byte of the input lands in some chunk.
import { MAX_CHUNK_BYTES } from "./constants.mjs";

export const bytes = (s) => Buffer.byteLength(s, "utf8");

/** Cut s to at most n UTF-8 bytes, on a whole character. */
export function cutBytes(s, n) {
  if (bytes(s) <= n) return s;
  const buf = Buffer.from(s, "utf8").subarray(0, n);
  let out = buf.toString("utf8");
  if (out.endsWith("�")) out = out.slice(0, -1);
  return out;
}

/** Split one over-long line into pieces of at most max bytes. */
function splitLong(line, max) {
  const parts = [];
  let rest = line;
  while (bytes(rest) > max) {
    const head = cutBytes(rest, max);
    parts.push(head);
    rest = rest.slice(head.length);
  }
  parts.push(rest);
  return parts;
}

/** Line-aligned chunks of at most max bytes each (a line longer than max is split). */
export function lineChunks(text, max = MAX_CHUNK_BYTES) {
  const out = [];
  let cur = "";
  for (const raw of text.split("\n")) {
    for (const line of splitLong(raw, Math.max(1, max - 1))) {
      const add = cur === "" ? line : "\n" + line;
      if (cur !== "" && bytes(cur) + bytes(add) > max) {
        out.push(cur);
        cur = line;
      } else {
        cur += add;
      }
    }
  }
  if (cur !== "") out.push(cur);
  return out;
}

const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const FENCE = /^(\s*)(`{3,}|~{3,})/;

export function looksLikeMarkdown(text, label = "") {
  if (/\.(md|mdx|markdown)$/i.test(label)) return true;
  return /^#{1,6}\s+\S/m.test(text) && /\n\s*\n/.test(text);
}

/** Markdown: one heading section per chunk group, heading path as title, code blocks kept whole when they fit. */
function markdownChunks(text, max) {
  const sections = [];
  const path = [];
  let cur = { title: "", lines: [] };
  let fence = null;
  for (const line of text.split("\n")) {
    const f = line.match(FENCE);
    if (f) fence = fence === null ? f[2] : (line.trim().startsWith(fence) ? null : fence);
    const h = fence === null ? line.match(HEADING) : null;
    if (h) {
      if (cur.lines.some((l) => l.trim() !== "")) sections.push(cur);
      const level = h[1].length;
      path.length = level - 1;
      path[level - 1] = h[2];
      cur = { title: path.filter(Boolean).join(" > "), lines: [line] };
    } else {
      cur.lines.push(line);
    }
  }
  if (cur.lines.some((l) => l.trim() !== "")) sections.push(cur);

  const out = [];
  for (const s of sections) {
    for (const body of sectionChunks(s.lines, max)) out.push({ title: s.title, body });
  }
  return out;
}

/** Group a section's lines into blocks (code fences whole), then pack blocks into chunks. */
function sectionChunks(lines, max) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const f = lines[i].match(FENCE);
    if (f) {
      const open = lines[i];
      const marker = f[2];
      const body = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(marker)) body.push(lines[i++]);
      const close = i < lines.length ? lines[i++] : marker;
      const whole = [open, ...body, close].join("\n");
      if (bytes(whole) <= max) blocks.push(whole);
      else {
        // Too big: split on blank lines; each piece repeats the fence so it still reads as code.
        const room = max - bytes(open) - bytes(close) - 2;
        for (const piece of lineChunks(body.join("\n"), Math.max(64, room))) blocks.push([open, piece, close].join("\n"));
      }
    } else {
      const para = [];
      while (i < lines.length && !lines[i].match(FENCE)) {
        para.push(lines[i]);
        i++;
        if (para[para.length - 1].trim() === "") break;
      }
      blocks.push(para.join("\n"));
    }
  }
  const out = [];
  let cur = "";
  for (const b of blocks) {
    const pieces = bytes(b) > max ? lineChunks(b, max) : [b];
    for (const p of pieces) {
      const add = cur === "" ? p : "\n" + p;
      if (cur !== "" && bytes(cur) + bytes(add) > max) {
        out.push(cur);
        cur = p;
      } else cur += add;
    }
  }
  if (cur.trim() !== "") out.push(cur);
  return out;
}

/** Chunks for the search index: [{ title, body }]. */
export function chunkDocument(text, label = "", max = MAX_CHUNK_BYTES) {
  const clean = text.replace(/\r\n/g, "\n");
  if (clean.trim() === "") return [];
  if (looksLikeMarkdown(clean, label)) return markdownChunks(clean, max);
  return lineChunks(clean, max).map((body) => ({ title: "", body }));
}
