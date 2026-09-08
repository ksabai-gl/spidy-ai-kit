---
mode: 'agent'
description: 'Refresh AI context kit files in this repo from the latest templates. Preview → yes → apply.'
---

# Sync context — {{REPO_NAME}}

Follow [`.cursor/commands/sync-context.md`](../../.cursor/commands/sync-context.md) and [`docs/command-rules.md`](../../docs/command-rules.md).

- **Input:** `/sync-context <repo-path>`. Full path required if the workspace has more than one folder. If exactly one folder → use it. Never guess.
- Kit path resolved dynamically (env var / `.ai-context-kit.json` / sibling scan / ask). Never hardcoded.
- Preview drift + `Will update` / `Will skip` tables. Stop.
- After `yes`: run `scaffold-ai-context.mjs --apply --force --confirm-overwrite`.
- Never overwrite `AGENTS.md` / `CLAUDE.md` / `copilot-instructions.md` without explicit `--overwrite-agents` opt-in.
