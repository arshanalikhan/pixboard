# context-mode-replica

> This folder is a separate project kept inside the Pixboard repo. It is not part of the Pixboard app, and it is
> licensed under the Elastic License 2.0 (see `LICENSE` here), not under Pixboard's MIT license.

A compact, zero-dependency replica of [mksglu/context-mode](https://github.com/mksglu/context-mode).
It keeps large tool output out of a coding agent's context window: the full output goes into a local
SQLite FTS5 index, and the agent gets back only the part it asked for.

About 1,500 lines of plain JavaScript (no build step, no npm installs). The original is about 25,000 lines of
TypeScript and supports 11 agents; this replica targets **Claude Code** and any MCP client.

## Requirements

- Node 22.5 or later (for the built-in `node:sqlite` with FTS5). The original needs Node 24.15+.
- git (optional, for project and worktree detection and `.gitignore`-aware folder indexing).

## Run it

```sh
cd context-mode-replica
npm test                                        # 35 tests, all local
node --no-warnings bin/context-mode-replica.mjs doctor
```

### As a Claude Code plugin

The folder is a Claude Code plugin (`.claude-plugin/plugin.json` for the MCP server, `hooks/hooks.json` for the hooks).

```sh
claude --plugin-dir /path/to/context-mode-replica
```

### As a plain MCP server (any MCP client)

```json
{ "mcpServers": { "context-mode-replica": { "command": "node", "args": ["--no-warnings", "/path/to/context-mode-replica/bin/context-mode-replica.mjs", "serve"] } } }
```

## What it does

| Part | What it does | File |
|---|---|---|
| `ctx_execute` | Runs shell, JavaScript, TypeScript, Python, Ruby, Perl, PHP, Go or R in a child process in the project folder. Only what the code prints comes back (up to 16 KB). Bigger output, or output over 4 KB with an `intent`, is indexed and only the matching chunks come back. A `file` is passed in `CTX_FILE`. On timeout the whole process group is killed. | `src/sandbox.mjs`, `src/tools.mjs` |
| `ctx_batch` | Runs several shell commands, indexes all output, answers several queries over it in one call. | `src/tools.mjs` |
| `ctx_index` | Indexes a file, a folder (respects `.gitignore`), raw text, or a URL (HTML converted to Markdown). The fetch refuses private, loopback and link-local addresses, pins the address it checked, and re-checks each redirect. | `src/tools.mjs`, `src/fetch.mjs` |
| `ctx_search` | BM25 in a Porter-stemmed FTS5 table plus a trigram table (paths, names, parts of words), fused with Reciprocal Rank Fusion (k = 60). Project scope adds a recency list. Scopes: session, worktree, project. Spelling fix when nothing matches. `sort:"timeline"` pages by time; queries `[""]` with a `source` reads a source whole. | `src/store.mjs`, `src/tools.mjs` |
| `ctx_resume` | A state block of at most 2 KB built from the session journal: open errors, user requests, files changed, what was indexed. Kind weight times recency decay, greedy fill, rows never cut. | `src/resume.mjs` |
| `ctx_stats`, `ctx_doctor`, `ctx_purge` | Bytes kept out of context; install checks; delete by session, source or project. | `src/tools.mjs` |
| Hooks | `PreToolUse` denies a whole-file `Read` over 16 KB and names three ways around it. `PostToolUse` indexes host tool output over 4 KB and replaces it with the best-matching whole chunks plus a `ctx_search` pointer, in the tool's own output shape. `SessionStart` adds the instructions, indexes `CLAUDE.md`/`AGENTS.md`, and after a compaction adds the state block. `UserPromptSubmit` journals the prompt for ranking and resume. Hooks always exit 0. | `src/hook.mjs` |

## New: rerun diff (not in the original)

Agents rerun the same command many times while they fix something: the test suite, a build, a linter. Each run's
output is mostly the same as the last one. When a command this replica has seen before in the same worktree prints
more than 4 KB again, the agent gets only what changed since the last run:

```text
Same command as 2 min ago (exit 1 again). 2 lines added, 2 removed, 400 unchanged and hidden. 1 problem line gone, 1 new problem line.
- ✗ test 3 FAILED expected 200 got 500 (13ms)
- ✓ test 99 passed (109ms)
+ ✗ test 99 FAILED expected 200 got 500 (139ms)
+ ✓ test 3 passed (43ms)
Full output: ctx_search({queries:["…"], source:"x"})
```

- Works for `ctx_execute` (same language and code), host `Bash` calls through the `PostToolUse` hook (same command),
  and `ctx_batch`, which adds "unchanged since last run" or "+N -M lines since last run" to each command's line.
- Timings, clock times, timestamps, colour codes, memory addresses and temp paths are ignored, so a rerun that only
  took longer reads as unchanged.
- Lines with failures or errors are listed first. The full output is still indexed for `ctx_search`.
- When more than half the lines changed, a diff does not help, so the normal view comes back.
- `ctx_execute({..., diff:false})` turns it off for one call.
- Code: `src/rerun.mjs`; the last output per command is kept in the `runs` table (at most 4 MB each).

Data lives in `~/.context-mode-replica/projects/<hash>/context.db` (one database per project, WAL mode).
Set `CTX_DATA_DIR` to move it.

## Left out on purpose

- Adapters for the other 10 agents (Codex, Gemini CLI, Qwen, Copilot CLI, VS Code, Kiro, ZCode, Pi, OpenCode, OMP), and `setup` / `ctx_upgrade`, which edit those agents' config files.
- The deny-rule shell parser that applies your Bash deny rules inside `ctx_execute` code.
- Benchmarks and the release tooling.

## Security note

As in the original, "sandbox" means the output stays out of the context. The code still runs on your machine as
you, with your files and network, so keep your agent's own permission prompts on.

## License

Elastic License 2.0, as the original. See `LICENSE` and `NOTICE.md`.
