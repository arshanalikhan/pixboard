// Where a project's data lives: one SQLite file per project, outside the repo.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import path from "node:path";

export function dataRoot(env = process.env) {
  return env.CTX_DATA_DIR || path.join(homedir(), ".context-mode-replica");
}

function gitTop(dir) {
  try {
    const r = spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 3000 });
    return r.status === 0 ? r.stdout.trim() : null;
  } catch {
    return null;
  }
}

function gitCommonRoot(dir) {
  // The main checkout of a worktree, so every worktree of one repo shares one project database.
  try {
    const r = spawnSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 3000 });
    if (r.status !== 0) return null;
    const common = r.stdout.trim();
    return path.basename(common) === ".git" ? path.dirname(common) : common;
  } catch {
    return null;
  }
}

export function sha16(s) {
  return createHash("sha256").update(s).digest("hex").slice(0, 16);
}

/** { root, worktree, key, dir, dbPath } for the directory the agent works in. */
export function resolveProject(cwd = process.cwd(), env = process.env) {
  const start = path.resolve(env.CLAUDE_PROJECT_DIR || cwd);
  const worktree = gitTop(start) ?? start;
  const root = gitCommonRoot(start) ?? worktree;
  const key = sha16(root);
  const dir = path.join(dataRoot(env), "projects", key);
  return { root, worktree, key, dir, dbPath: path.join(dir, "context.db") };
}
