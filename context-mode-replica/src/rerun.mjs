// Rerun diff: when the agent runs a command it already ran in this worktree, show only what changed since the
// last run, instead of the whole output again. Agents rerun the same test or build command many times while
// fixing something; most of each run is the same as the one before.
import { createHash } from "node:crypto";
import { bytes, cutBytes } from "./chunk.mjs";
import { DIFF_MAX_CHANGED_SHARE, DIFF_RETURN_BYTES, RUN_STORE_MAX_BYTES } from "./constants.mjs";

/** One key per command: the tool plus the command text with its whitespace collapsed. */
export function commandKey(tool, text) {
  return createHash("sha256").update(tool + "\0" + String(text).replace(/\s+/g, " ").trim()).digest("hex").slice(0, 32);
}

// Parts of a line that change on every run without meaning anything: colours, clock times, durations, addresses.
const NOISE = [
  [/\x1b\[[0-9;?]*[ -/]*[@-~]/g, ""],
  [/\b\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?(?:Z|[+-]\d{2}:?\d{2})?/g, "<time>"],
  [/\b\d{1,2}:\d{2}:\d{2}(?:[.,]\d+)?\b/g, "<time>"],
  [/\b\d+(?:\.\d+)?\s?(?:ms|µs|us|ns|s|sec|secs|seconds|m|min)\b/g, "<dur>"],
  [/\b0x[0-9a-f]{6,}\b/gi, "<addr>"],
  [/\/tmp\/[\w.-]+/g, "/tmp/<tmp>"],
  [/\bpid[ =:]?\d+\b/gi, "pid <n>"],
];

export function normalizeLine(line) {
  let s = line;
  for (const [re, to] of NOISE) s = s.replace(re, to);
  return s.replace(/\s+$/, "");
}

/**
 * Line diff of two outputs, compared after normalizing. A multiset diff: a line counts as added if the new
 * output holds it more times than the old one. Added lines keep the new output's order, removed the old one's.
 */
export function diffOutputs(oldText, newText) {
  const oldLines = oldText.split("\n");
  const newLines = newText.split("\n");
  const count = new Map();
  for (const l of oldLines) {
    const k = normalizeLine(l);
    count.set(k, (count.get(k) ?? 0) + 1);
  }
  const added = [];
  for (const l of newLines) {
    const k = normalizeLine(l);
    const n = count.get(k) ?? 0;
    if (n > 0) count.set(k, n - 1);
    else if (k.trim() !== "") added.push(l);
  }
  const removed = [];
  for (const l of oldLines) {
    const k = normalizeLine(l);
    const n = count.get(k) ?? 0;
    if (n > 0) {
      count.set(k, n - 1);
      if (k.trim() !== "") removed.push(l);
    }
  }
  return { added, removed, oldLines: oldLines.length, newLines: newLines.length };
}

const PROBLEM = /\b(fail(?:ed|ure|ures|ing)?|error(?:s)?|exception|panic(?:ked)?|not ok|assertion|✗|✕|×)\b|✗|✕/i;

function ago(ms) {
  const s = Math.round(ms / 1000);
  if (s < 90) return `${s}s ago`;
  if (s < 5400) return `${Math.round(s / 60)} min ago`;
  return `${Math.round(s / 3600)} h ago`;
}

/**
 * The reply for a rerun, or null when a diff would not help (no earlier run, or most lines changed).
 * prev: { output, exit_code, created_at }; cur: { output, exitCode }.
 */
export function rerunView(prev, cur, { budget = DIFF_RETURN_BYTES, now = Date.now(), label } = {}) {
  if (!prev) return null;
  const d = diffOutputs(prev.output, cur.output);
  const changed = d.added.length + d.removed.length;
  if (changed > 0 && changed > Math.max(d.oldLines, d.newLines) * DIFF_MAX_CHANGED_SHARE) return null;

  const known = prev.exit_code !== null && prev.exit_code !== undefined && cur.exitCode !== null && cur.exitCode !== undefined;
  const exit = !known ? "" : prev.exit_code === cur.exitCode ? ` (exit ${cur.exitCode} again)` : ` (exit ${prev.exit_code} → ${cur.exitCode})`;
  const head = `Same command as ${ago(now - prev.created_at)}${exit}.`;
  if (changed === 0) return `${head} Output is unchanged (${d.newLines} lines); timings and timestamps ignored.`;

  const gone = d.removed.filter((l) => PROBLEM.test(l)).length;
  const fresh = d.added.filter((l) => PROBLEM.test(l)).length;
  const verdict = [gone ? `${gone} problem line${gone > 1 ? "s" : ""} gone` : "", fresh ? `${fresh} new problem line${fresh > 1 ? "s" : ""}` : ""].filter(Boolean).join(", ");
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const lines = [`${head} ${plural(d.added.length, "line")} added, ${d.removed.length} removed, ${d.newLines - d.added.length} unchanged and hidden.${verdict ? " " + verdict[0].toUpperCase() + verdict.slice(1) + "." : ""}`];

  // Problem lines first, then the rest, each side in its own order, within the budget.
  const order = (arr, sign) => [...arr.filter((l) => PROBLEM.test(l)), ...arr.filter((l) => !PROBLEM.test(l))].map((l) => `${sign} ${l}`);
  const tail = label ? `Full output: ctx_search({queries:["…"], source:${JSON.stringify(label)}})` : "";
  let used = bytes(lines[0]) + bytes(tail) + 2;
  let hidden = 0;
  for (const l of [...order(d.removed, "-"), ...order(d.added, "+")]) {
    const t = bytes(l) > 300 ? cutBytes(l, 296) + " …" : l;
    if (used + bytes(t) + 1 > budget) { hidden++; continue; }
    lines.push(t);
    used += bytes(t) + 1;
  }
  if (hidden) lines.push(`(${hidden} more changed lines not shown)`);
  if (tail) lines.push(tail);
  return lines.join("\n");
}

/** What to keep of an output for the next comparison. */
export function storable(output) {
  return bytes(output) > RUN_STORE_MAX_BYTES ? cutBytes(output, RUN_STORE_MAX_BYTES) : output;
}
