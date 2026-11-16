---
description: Sync context
---

# Sync context — {{REPO_NAME}}

**No model.** Refresh kit files in **one repo**. Copy the printed command, or reply `/sync-context yes`.

| Input | Script |
|---|---|
| `/sync-context` | this folder |
| `/sync-context <repo-path>` | `--repo` that path |
| `/sync-context yes` | `--apply` |

Does not overwrite `AGENTS.md`. First install of many repos → `/setup-context`. All repos that already have kit → `/sync-context-all`.

**Multi-root workspaces (2+ folders):** `<repo-path>` is required (full path) — never guess.

After apply, spot-check: Benchmark footers still on commands (`## End every turn` / `## Benchmark`), token hooks present (`.cursor/hooks.json`, `.claude/settings.json` hooks, `.github/hooks/token-usage.json`), and `AGENTS.md` still has Benchmark-every-turn (rule **12**). Do not `--overwrite-agents` unless the user asked. Next step is usually resume the command the user was running.

## Do not

- Scan every child repo (that is `/sync-context-all`).
- Analyze source or the kit in chat.
- Overwrite `AGENTS.md`.
