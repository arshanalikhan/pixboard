#!/usr/bin/env node
// context-mode-replica [serve|hook|doctor|search <query>|stats]
import { startServer } from "../src/server.mjs";
import { runHookCli } from "../src/hook.mjs";
import { resolveProject } from "../src/project.mjs";
import { openStore } from "../src/store.mjs";
import { makeTools } from "../src/tools.mjs";

const [cmd = "serve", ...rest] = process.argv.slice(2);

async function oneShot(name, input) {
  const project = resolveProject();
  const store = openStore(project.dbPath);
  const tools = makeTools({ store, project, session: () => store.getMeta("current_session") || "cli" });
  const r = await tools.call(name, input);
  store.close();
  process.stdout.write(r.text + "\n");
  process.exit(r.isError ? 1 : 0);
}

switch (cmd) {
  case "serve":
    startServer();
    break;
  case "hook":
    await runHookCli();
    break;
  case "doctor":
    await oneShot("ctx_doctor", {});
    break;
  case "stats":
    await oneShot("ctx_stats", {});
    break;
  case "search":
    await oneShot("ctx_search", { queries: [rest.join(" ")], scope: "project" });
    break;
  default:
    process.stderr.write("usage: context-mode-replica [serve|hook|doctor|stats|search <query>]\n");
    process.exit(2);
}
