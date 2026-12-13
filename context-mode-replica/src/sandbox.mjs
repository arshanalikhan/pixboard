// Runs code as a local child process in the project folder. "Sandbox" means the output stays out of the
// agent's context; the code still runs as the user, with the user's files and network.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { EXEC_TIMEOUT_MS, KILL_GRACE_MS } from "./constants.mjs";

const which = new Map();
export function onPath(bin) {
  if (!which.has(bin)) {
    const r = spawnSync(process.platform === "win32" ? "where" : "which", [bin], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    which.set(bin, r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : null);
  }
  return which.get(bin);
}

const nodeMajor = Number(process.versions.node.split(".")[0]);
const nodeMinor = Number(process.versions.node.split(".")[1]);

/** language -> { ext, cmd(file) } ; the first runtime found on PATH wins. */
const RUNTIMES = {
  shell: [{ bin: "bash", ext: ".sh", cmd: (f) => ["bash", f] }, { bin: "sh", ext: ".sh", cmd: (f) => ["sh", f] }],
  javascript: [{ bin: "node", ext: ".mjs", cmd: (f) => [process.execPath, f], always: true }],
  typescript: [
    { bin: "bun", ext: ".ts", cmd: (f) => ["bun", "run", f] },
    { bin: "tsx", ext: ".ts", cmd: (f) => ["tsx", f] },
    { bin: "node", ext: ".ts", cmd: (f) => [process.execPath, "--experimental-strip-types", "--no-warnings", f], always: nodeMajor > 22 || (nodeMajor === 22 && nodeMinor >= 6) },
  ],
  python: [{ bin: "python3", ext: ".py", cmd: (f) => ["python3", f] }, { bin: "python", ext: ".py", cmd: (f) => ["python", f] }],
  ruby: [{ bin: "ruby", ext: ".rb", cmd: (f) => ["ruby", f] }],
  perl: [{ bin: "perl", ext: ".pl", cmd: (f) => ["perl", f] }],
  php: [{ bin: "php", ext: ".php", cmd: (f) => ["php", f] }],
  go: [{ bin: "go", ext: ".go", cmd: (f) => ["go", "run", f] }],
  r: [{ bin: "Rscript", ext: ".R", cmd: (f) => ["Rscript", f] }],
};
export const LANGUAGES = Object.keys(RUNTIMES);

export function findRuntime(language) {
  for (const r of RUNTIMES[language] ?? []) if (r.always || onPath(r.bin)) return r;
  return null;
}

// Preload variables would inject code into every child runtime; the child gets the environment without them.
const PRELOAD = ["NODE_OPTIONS", "BUN_OPTIONS", "DENO_OPTIONS", "PYTHONSTARTUP", "PERL5OPT", "RUBYOPT", "LD_PRELOAD", "DYLD_INSERT_LIBRARIES"];
export function childEnv(extra = {}) {
  const env = { ...process.env, ...extra };
  for (const k of PRELOAD) delete env[k];
  return env;
}

function killTree(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === "win32") {
    spawn("taskkill", ["/F", "/T", "/PID", String(child.pid)], { stdio: "ignore", windowsHide: true });
    return;
  }
  try { process.kill(-child.pid, "SIGTERM"); } catch { /* already gone */ }
  setTimeout(() => {
    try { process.kill(-child.pid, "SIGKILL"); } catch { /* already gone */ }
  }, KILL_GRACE_MS).unref();
}

/**
 * Run code; resolve { stdout, stderr, exitCode, timedOut, ms, runtime }.
 * The whole process group is killed on timeout or abort, so grandchildren do not linger.
 */
export function runCode({ language, code, cwd, timeoutMs = EXEC_TIMEOUT_MS, env = {}, signal }) {
  const rt = findRuntime(language);
  if (!rt) return Promise.resolve({ error: `No runtime for ${language} on PATH. Supported: ${LANGUAGES.join(", ")}.` });
  const dir = mkdtempSync(path.join(tmpdir(), "ctx-run-"));
  const file = path.join(dir, "main" + rt.ext);
  writeFileSync(file, code);
  const [cmd, ...args] = rt.cmd(file);
  const started = Date.now();
  const timeout = Math.min(Math.max(1, timeoutMs | 0), EXEC_TIMEOUT_MS);
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd, env: childEnv(env), stdio: ["ignore", "pipe", "pipe"], detached: process.platform !== "win32", windowsHide: true });
    const out = [];
    const err = [];
    let timedOut = false;
    child.stdout.on("data", (b) => out.push(b));
    child.stderr.on("data", (b) => err.push(b));
    const t = setTimeout(() => { timedOut = true; killTree(child); }, timeout);
    const onAbort = () => killTree(child);
    signal?.addEventListener("abort", onAbort, { once: true });
    let finished = false;
    const done = (exitCode, spawnError) => {
      if (finished) return;
      finished = true;
      clearTimeout(t);
      signal?.removeEventListener("abort", onAbort);
      rmSync(dir, { recursive: true, force: true });
      resolve({
        stdout: Buffer.concat(out).toString("utf8"),
        stderr: Buffer.concat(err).toString("utf8") + (spawnError ? String(spawnError.message) : ""),
        exitCode,
        timedOut,
        ms: Date.now() - started,
        runtime: rt.bin,
      });
    };
    child.on("error", (e) => done(127, e));
    child.on("close", (code, sig) => done(code ?? (sig ? 128 + 9 : 1)));
  });
}
