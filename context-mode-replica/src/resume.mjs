// After a context compaction: rebuild a small state block from the session journal.
// Score = kind weight x recency decay; pick greedily by score within the byte budget; never cut a row's text,
// a row that does not fit becomes a one-line pointer instead.
import { DECAY_HALF_LIFE_TURNS, POINTER_MIN, STATE_BUDGET, WEIGHT } from "./constants.mjs";
import { bytes } from "./chunk.mjs";

const SECTION = [
  ["toolerr", "Open errors"],
  ["decision", "Decisions"],
  ["prompt", "User requests"],
  ["edit", "Files changed"],
  ["index", "Indexed for ctx_search"],
];

export function decay(age) {
  return 0.25 + 0.75 * Math.pow(2, -Math.max(0, age) / DECAY_HALF_LIFE_TURNS);
}

function kindOf(e) {
  if (e.kind === "prompt" || e.kind === "edit" || e.kind === "index" || e.kind === "decision") return e.kind;
  if (e.exit_code !== null && e.exit_code !== 0) return "toolerr";
  return null;
}

function line(e) {
  const t = String(e.text ?? e.path ?? "").replace(/\s+/g, " ").trim();
  return `- [turn ${e.turn}] ${t}`;
}

export function buildState(events, { budget = STATE_BUDGET } = {}) {
  if (events.length === 0) return "";
  const turn = Math.max(...events.map((e) => e.turn));
  // An error that a later run of the same command fixed is not open any more.
  const fixed = new Set();
  const seen = new Map();
  for (const e of events) {
    const key = `${e.tool}|${e.path ?? ""}|${e.text?.split("\n")[0] ?? ""}`;
    if (e.exit_code === 0 && seen.has(key)) fixed.add(seen.get(key));
    if (e.exit_code !== null && e.exit_code !== 0) seen.set(key, e.seq);
  }
  // Latest row per edited path only.
  const lastEdit = new Map();
  for (const e of events) if (e.kind === "edit") lastEdit.set(e.path, e.seq);

  const cands = [];
  for (const e of events) {
    const k = kindOf(e);
    if (!k || fixed.has(e.seq)) continue;
    if (k === "edit" && lastEdit.get(e.path) !== e.seq) continue;
    cands.push({ e, k, score: WEIGHT[k] * decay(turn - e.turn), text: line(e) });
  }
  cands.sort((a, b) => b.score - a.score || b.e.seq - a.e.seq);

  const header = "## Session state (context-mode)\n";
  let used = bytes(header);
  const room = budget - POINTER_MIN;
  const chosen = [];
  const pointers = [];
  for (const c of cands) {
    const add = bytes(c.text) + 1;
    if (used + add <= room) {
      chosen.push(c);
      used += add;
    } else pointers.push(c);
  }
  const out = [header.trimEnd()];
  for (const [k, title] of SECTION) {
    const rows = chosen.filter((c) => c.k === k).sort((a, b) => a.e.seq - b.e.seq);
    if (rows.length) out.push(`### ${title}`, ...rows.map((r) => r.text));
  }
  const ptrLines = [];
  let pUsed = bytes(out.join("\n"));
  for (const p of pointers) {
    const l = `- ${p.k} row, ctx_resume({seq:${p.e.seq}})`;
    if (pUsed + bytes(l) + 40 > budget) break;
    ptrLines.push(l);
    pUsed += bytes(l) + 1;
  }
  if (ptrLines.length) out.push("### More (full rows)", ...ptrLines);
  out.push("Use ctx_search for indexed output before you run a command again.");
  return out.join("\n");
}
