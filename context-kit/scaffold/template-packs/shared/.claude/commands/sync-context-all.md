# Sync context — all repos

Follow [`.cursor/commands/sync-context-all.md`](../../.cursor/commands/sync-context-all.md).

Bare `/sync-context-all` does not call the model. Copy `node .cursor/scripts/run-sync-context-all.mjs`, or reply `/sync-context-all yes`. Repos without kit files are skipped. The script does not overwrite `AGENTS.md`.
