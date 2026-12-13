import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { resolveProject } from "../src/project.mjs";
import { openStore } from "../src/store.mjs";
import { makeTools } from "../src/tools.mjs";

/** A throwaway git project and data root; returns { dir, env, project, store, tools, cleanup }. */
export function sandboxProject() {
  const base = mkdtempSync(path.join(tmpdir(), "cmr-test-"));
  const dir = path.join(base, "proj");
  spawnSync("mkdir", ["-p", dir]);
  spawnSync("git", ["init", "-q", dir]);
  const env = { ...process.env, CTX_DATA_DIR: path.join(base, "data"), CLAUDE_PROJECT_DIR: dir };
  const project = resolveProject(dir, env);
  const store = openStore(project.dbPath);
  let session = "s1";
  const tools = makeTools({ store, project, session: () => session });
  return {
    base, dir, env, project, store, tools,
    setSession: (s) => { session = s; },
    cleanup: () => { try { store.close(); } catch {} rmSync(base, { recursive: true, force: true }); },
  };
}
