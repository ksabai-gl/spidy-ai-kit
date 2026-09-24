# Sync context — {{REPO_NAME}}

**No model.** Refresh kit files in **one repo**. Copy the printed command, or reply `/sync-context yes`.

| Input | Script |
|---|---|
| `/sync-context` | this folder |
| `/sync-context <repo-path>` | `--repo` that path |
| `/sync-context yes` | `--apply` |

Does not overwrite `AGENTS.md`. First install of many repos → `/setup-context`. All repos that already have kit → `/sync-context-all`.

## Do not

- Scan every child repo (that is `/sync-context-all`).
- Analyze source or the kit in chat.
- Overwrite `AGENTS.md`.
