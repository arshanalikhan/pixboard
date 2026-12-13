// One SQLite database per project: FTS5 twice (Porter words, trigram parts), a journal of tool calls, and stats.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DB_TIMEOUT_MS, RRF_K, SEARCH_PAGE_SIZE } from "./constants.mjs";
import { bytes } from "./chunk.mjs";

// node:sqlite prints an "experimental" warning on load; it would land in hook and MCP stderr on every call.
const emit = process.emitWarning;
process.emitWarning = function (w, ...rest) {
  if (String(w?.message ?? w).includes("SQLite")) return;
  return emit.call(process, w, ...rest);
};
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS sources (
  id INTEGER PRIMARY KEY, label TEXT NOT NULL, session TEXT, worktree TEXT, bytes INTEGER NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sources_label ON sources(label);
CREATE TABLE IF NOT EXISTS chunks (
  id INTEGER PRIMARY KEY, source_id INTEGER NOT NULL, title TEXT NOT NULL DEFAULT '', body TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS chunks_source ON chunks(source_id);
CREATE INDEX IF NOT EXISTS chunks_time ON chunks(created_at, id);
CREATE VIRTUAL TABLE IF NOT EXISTS chunks_fts USING fts5(title, body, content='chunks', content_rowid='id', tokenize='porter unicode61');
CREATE VIRTUAL TABLE IF NOT EXISTS chunks_tri USING fts5(title, body, content='chunks', content_rowid='id', tokenize='trigram');
CREATE VIRTUAL TABLE IF NOT EXISTS chunks_vocab USING fts5vocab(chunks_fts, 'row');
CREATE TRIGGER IF NOT EXISTS chunks_ai AFTER INSERT ON chunks BEGIN
  INSERT INTO chunks_fts(rowid, title, body) VALUES (new.id, new.title, new.body);
  INSERT INTO chunks_tri(rowid, title, body) VALUES (new.id, new.title, new.body);
END;
CREATE TRIGGER IF NOT EXISTS chunks_ad AFTER DELETE ON chunks BEGIN
  INSERT INTO chunks_fts(chunks_fts, rowid, title, body) VALUES ('delete', old.id, old.title, old.body);
  INSERT INTO chunks_tri(chunks_tri, rowid, title, body) VALUES ('delete', old.id, old.title, old.body);
END;
CREATE TABLE IF NOT EXISTS events (
  seq INTEGER PRIMARY KEY, session TEXT, turn INTEGER NOT NULL DEFAULT 0, kind TEXT NOT NULL, tool TEXT, path TEXT,
  text TEXT, raw_bytes INTEGER NOT NULL DEFAULT 0, returned_bytes INTEGER NOT NULL DEFAULT 0, exit_code INTEGER,
  created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS events_session ON events(session, seq);
CREATE TABLE IF NOT EXISTS runs (
  key TEXT NOT NULL, worktree TEXT NOT NULL, command TEXT, output TEXT NOT NULL, exit_code INTEGER, created_at INTEGER NOT NULL,
  PRIMARY KEY (key, worktree));
`;

export function openStore(dbPath) {
  if (dbPath !== ":memory:") mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath, { timeout: DB_TIMEOUT_MS });
  if (dbPath !== ":memory:") db.exec("PRAGMA journal_mode = WAL");
  db.exec(`PRAGMA busy_timeout = ${DB_TIMEOUT_MS}; PRAGMA synchronous = NORMAL;`);
  db.exec(SCHEMA);
  return new Store(db);
}

/** Words of a query, lower case, letters and digits only. */
export function words(q) {
  return (String(q).toLowerCase().match(/[\p{L}\p{N}_]+/gu) ?? []).filter((w) => w.length > 0);
}

const quote = (s) => '"' + s.replace(/"/g, '""') + '"';

/** FTS5 MATCH text for the Porter table: any word may match; BM25 ranks rows with more of them higher. */
export function wordMatch(q) {
  const w = [...new Set(words(q))];
  return w.length ? w.map(quote).join(" OR ") : null;
}

/** FTS5 MATCH text for the trigram table: whole terms of 3+ characters (paths, names, parts of words). */
export function trigramMatch(q) {
  const terms = [...new Set(String(q).split(/\s+/).map((t) => t.replace(/^["'`(]+|["'`),.;:]+$/g, "")).filter((t) => t.length >= 3))];
  return terms.length ? terms.map(quote).join(" OR ") : null;
}

function levenshtein(a, b, cap) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > cap) return cap + 1;
    prev = cur;
  }
  return prev[b.length];
}

export class Store {
  constructor(db) {
    this.db = db;
  }

  close() {
    this.db.close();
  }

  tx(fn) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const r = fn();
      this.db.exec("COMMIT");
      return r;
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }

  getMeta(key) {
    return this.db.prepare("SELECT value FROM meta WHERE key = ?").get(key)?.value ?? null;
  }

  setMeta(key, value) {
    this.db.prepare("INSERT INTO meta(key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, String(value));
  }

  /** Index chunks under one source label. Re-indexing the same label replaces its old rows. */
  addSource({ label, session = null, worktree = null, chunks, replace = true, now = Date.now() }) {
    return this.tx(() => {
      if (replace) this.#deleteWhere("label = ?", [label]);
      const total = chunks.reduce((n, c) => n + bytes(c.body), 0);
      const { lastInsertRowid } = this.db
        .prepare("INSERT INTO sources(label, session, worktree, bytes, created_at) VALUES (?, ?, ?, ?, ?)")
        .run(label, session, worktree, total, now);
      const ins = this.db.prepare("INSERT INTO chunks(source_id, title, body, created_at) VALUES (?, ?, ?, ?)");
      for (const c of chunks) ins.run(lastInsertRowid, c.title ?? "", c.body, now);
      return { sourceId: Number(lastInsertRowid), chunks: chunks.length, bytes: total };
    });
  }

  #deleteWhere(where, args) {
    const ids = this.db.prepare(`SELECT id FROM sources WHERE ${where}`).all(...args).map((r) => r.id);
    const delChunks = this.db.prepare("DELETE FROM chunks WHERE source_id = ?");
    const delSource = this.db.prepare("DELETE FROM sources WHERE id = ?");
    let n = 0;
    for (const id of ids) {
      n += Number(delChunks.run(id).changes);
      delSource.run(id);
    }
    return { sources: ids.length, chunks: n };
  }

  purge({ session, source, all }) {
    return this.tx(() => {
      if (all) {
        const r = this.#deleteWhere("1 = 1", []);
        const e = Number(this.db.prepare("DELETE FROM events").run().changes);
        this.db.exec("DELETE FROM runs");
        return { ...r, events: e };
      }
      let r = { sources: 0, chunks: 0 };
      let e = 0;
      if (source !== undefined) r = this.#deleteWhere("label = ? OR label LIKE ? ESCAPE '\\'", [source, source.replace(/[\\%_]/g, "\\$&") + "#%"]);
      if (session !== undefined) {
        const s = this.#deleteWhere("session = ?", [session]);
        r = { sources: r.sources + s.sources, chunks: r.chunks + s.chunks };
        e = Number(this.db.prepare("DELETE FROM events WHERE session = ?").run(session).changes);
      }
      return { ...r, events: e };
    });
  }

  scopeFilter(scope, ctx) {
    if (scope === "session") return { sql: "s.session = ?", args: [ctx.session] };
    if (scope === "worktree") return { sql: "(s.worktree = ? OR s.worktree IS NULL)", args: [ctx.worktree] };
    return { sql: "1 = 1", args: [] };
  }

  #ranked(table, match, filter, sourceLabel, limit) {
    if (!match) return [];
    const extra = sourceLabel ? " AND (s.label = ? OR s.label LIKE ? ESCAPE '\\')" : "";
    const args = sourceLabel ? [sourceLabel, sourceLabel.replace(/[\\%_]/g, "\\$&") + "%"] : [];
    try {
      return this.db
        .prepare(
          `SELECT c.id, c.title, c.body, c.created_at, s.label, s.session FROM ${table} f
           JOIN chunks c ON c.id = f.rowid JOIN sources s ON s.id = c.source_id
           WHERE ${table} MATCH ? AND ${filter.sql}${extra}
           ORDER BY bm25(${table}, 2.0, 1.0) LIMIT ?`,
        )
        .all(match, ...filter.args, ...args, limit);
    } catch {
      return []; // a query FTS5 cannot parse matches nothing rather than failing the call
    }
  }

  #recent(filter, sourceLabel, limit) {
    const extra = sourceLabel ? " AND (s.label = ? OR s.label LIKE ? ESCAPE '\\')" : "";
    const args = sourceLabel ? [sourceLabel, sourceLabel.replace(/[\\%_]/g, "\\$&") + "%"] : [];
    return this.db
      .prepare(
        `SELECT c.id FROM chunks c JOIN sources s ON s.id = c.source_id WHERE ${filter.sql}${extra}
         ORDER BY c.created_at DESC, c.id DESC LIMIT ?`,
      )
      .all(...filter.args, ...args, limit);
  }

  /**
   * Relevance search: BM25 in the word table and in the trigram table, fused by Reciprocal Rank Fusion.
   * In project scope a recency list joins the fusion, so a good match that is also recent wins.
   */
  search(query, { scope = "worktree", ctx = {}, source, limit = SEARCH_PAGE_SIZE } = {}) {
    const filter = this.scopeFilter(scope, ctx);
    const lists = [
      this.#ranked("chunks_fts", wordMatch(query), filter, source, limit),
      this.#ranked("chunks_tri", trigramMatch(query), filter, source, limit),
    ];
    const rows = new Map();
    const score = new Map();
    for (const list of lists) {
      list.forEach((r, i) => {
        rows.set(r.id, r);
        score.set(r.id, (score.get(r.id) ?? 0) + 1 / (RRF_K + i + 1));
      });
    }
    if (scope === "project" && rows.size > 0) {
      this.#recent(filter, source, limit * 5).forEach((r, i) => {
        if (rows.has(r.id)) score.set(r.id, score.get(r.id) + 1 / (RRF_K + i + 1));
      });
    }
    return [...rows.values()]
      .map((r) => ({ ...r, score: score.get(r.id) }))
      .sort((a, b) => b.score - a.score || b.created_at - a.created_at || b.id - a.id);
  }

  /** Timeline order by real time (epoch ms cursor), optionally only rows matching the query. */
  timeline(query, { scope = "worktree", ctx = {}, source, after = { ms: 0, id: 0 }, limit = SEARCH_PAGE_SIZE } = {}) {
    const filter = this.scopeFilter(scope, ctx);
    const extra = source ? " AND (s.label = ? OR s.label LIKE ? ESCAPE '\\')" : "";
    const sargs = source ? [source, source.replace(/[\\%_]/g, "\\$&") + "%"] : [];
    const match = query ? wordMatch(query) : null;
    if (query && !match) return [];
    const sql = match
      ? `SELECT c.id, c.title, c.body, c.created_at, s.label, s.session FROM chunks_fts f JOIN chunks c ON c.id = f.rowid
         JOIN sources s ON s.id = c.source_id WHERE chunks_fts MATCH ? AND (c.created_at > ? OR (c.created_at = ? AND c.id > ?)) AND ${filter.sql}${extra}
         ORDER BY c.created_at, c.id LIMIT ?`
      : `SELECT c.id, c.title, c.body, c.created_at, s.label, s.session FROM chunks c JOIN sources s ON s.id = c.source_id
         WHERE (c.created_at > ? OR (c.created_at = ? AND c.id > ?)) AND ${filter.sql}${extra} ORDER BY c.created_at, c.id LIMIT ?`;
    const cur = [after.ms, after.ms, after.id];
    const args = match ? [match, ...cur, ...filter.args, ...sargs, limit] : [...cur, ...filter.args, ...sargs, limit];
    try {
      return this.db.prepare(sql).all(...args);
    } catch {
      return [];
    }
  }

  /** Before giving up on a query: the closest indexed word (edit distance up to 2) for each unknown word. */
  spellFix(query) {
    const fixed = [];
    let changed = false;
    // A word is known when FTS5 (which stems the query the same way as the index) finds it.
    const known = this.db.prepare("SELECT 1 FROM chunks_fts WHERE chunks_fts MATCH ? LIMIT 1");
    const near = this.db.prepare("SELECT term, doc FROM chunks_vocab WHERE term >= ? AND term < ? ORDER BY doc DESC LIMIT 2000");
    for (const w of words(query)) {
      if (w.length < 4 || known.get(quote(w))) {
        fixed.push(w);
        continue;
      }
      let best = null;
      for (const r of near.all(w[0], w[0] + "￿")) {
        // Index terms are Porter stems ("postgres" is stored as "postgr"), so also compare against w's same-length prefix.
        const d = Math.min(levenshtein(w, r.term, 2), r.term.length >= 4 ? levenshtein(w.slice(0, r.term.length + 1), r.term, 1) + 1 : 3);
        if (d <= 2 && (best === null || d < best.d)) best = { t: r.term, d };
      }
      if (best) {
        fixed.push(best.t);
        changed = true;
      } else fixed.push(w);
    }
    return changed ? fixed.join(" ") : null;
  }

  sources(ctx, scope = "project") {
    const filter = this.scopeFilter(scope, ctx);
    return this.db
      .prepare(`SELECT s.label, COUNT(c.id) AS chunks, s.bytes, s.created_at FROM sources s LEFT JOIN chunks c ON c.source_id = s.id
                WHERE ${filter.sql} GROUP BY s.id ORDER BY s.created_at DESC`)
      .all(...filter.args);
  }

  // ---------- last output per command (rerun diff) ----------

  lastRun(key, worktree) {
    return this.db.prepare("SELECT output, exit_code, created_at FROM runs WHERE key = ? AND worktree = ?").get(key, worktree) ?? null;
  }

  saveRun({ key, worktree, command, output, exitCode, now = Date.now() }) {
    this.db
      .prepare(`INSERT INTO runs(key, worktree, command, output, exit_code, created_at) VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT(key, worktree) DO UPDATE SET command = excluded.command, output = excluded.output,
                exit_code = excluded.exit_code, created_at = excluded.created_at`)
      .run(key, worktree, command, output, exitCode ?? null, now);
  }

  // ---------- journal ----------

  logEvent(e) {
    const r = this.db
      .prepare(
        `INSERT INTO events(session, turn, kind, tool, path, text, raw_bytes, returned_bytes, exit_code, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(e.session ?? null, e.turn ?? 0, e.kind, e.tool ?? null, e.path ?? null, e.text ?? null, e.rawBytes ?? 0, e.returnedBytes ?? 0, e.exitCode ?? null, e.now ?? Date.now());
    return Number(r.lastInsertRowid);
  }

  events(session) {
    return this.db.prepare("SELECT * FROM events WHERE session = ? ORDER BY seq").all(session);
  }

  event(seq) {
    return this.db.prepare("SELECT * FROM events WHERE seq = ?").get(seq) ?? null;
  }

  lastSession() {
    return this.db.prepare("SELECT session FROM events WHERE session IS NOT NULL ORDER BY seq DESC LIMIT 1").get()?.session ?? null;
  }

  currentTurn(session) {
    return this.db.prepare("SELECT COUNT(*) AS n FROM events WHERE session = ? AND kind = 'prompt'").get(session)?.n ?? 0;
  }

  lastPrompt(session) {
    return this.db.prepare("SELECT text FROM events WHERE session = ? AND kind = 'prompt' ORDER BY seq DESC LIMIT 1").get(session)?.text ?? "";
  }

  stats(session) {
    const q = (where, args) =>
      this.db.prepare(`SELECT COUNT(*) AS calls, COALESCE(SUM(raw_bytes),0) AS raw, COALESCE(SUM(returned_bytes),0) AS returned FROM events WHERE raw_bytes > 0 AND ${where}`).get(...args);
    return { session: q("session = ?", [session]), project: q("1 = 1", []) };
  }
}

/** BM25-rank short texts in memory (no disk): used to pick which chunks of a big output to show. */
export function rankTexts(texts, query) {
  const match = wordMatch(query);
  if (!match || texts.length === 0) return [];
  const mem = new DatabaseSync(":memory:");
  try {
    mem.exec("CREATE VIRTUAL TABLE t USING fts5(body, tokenize='porter unicode61')");
    const ins = mem.prepare("INSERT INTO t(rowid, body) VALUES (?, ?)");
    texts.forEach((t, i) => ins.run(i + 1, t));
    return mem.prepare("SELECT rowid - 1 AS i, bm25(t) AS s FROM t WHERE t MATCH ? ORDER BY s, rowid DESC").all(match).map((r) => r.i);
  } finally {
    mem.close();
  }
}
