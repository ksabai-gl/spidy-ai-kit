---
mode: 'agent'
description: 'Refresh AI context kit files in every repo under a root folder. Preview → yes → apply.'
---

# Sync context — all repos

Follow [`.cursor/commands/sync-context-all.md`](../../.cursor/commands/sync-context-all.md) and [`docs/command-rules.md`](../../docs/command-rules.md).

- Kit path + repos-root resolved dynamically (env vars / args / ask). Never hardcoded.
- List target repos (must have a build manifest), skip non-code folders and the kit itself.
- Preview `Will update` / `Will skip` per repo. Stop.
- After `yes`: run `rescaffold-all.ps1 -ReposRoot <root> -Apply -Force`.
- Report per-repo result table.
- Never overwrite `AGENTS.md` / `CLAUDE.md` / `copilot-instructions.md` without explicit `--overwrite-agents` opt-in.
