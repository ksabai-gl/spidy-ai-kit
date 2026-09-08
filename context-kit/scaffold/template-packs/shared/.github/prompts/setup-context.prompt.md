---
mode: 'agent'
description: 'Install or update the AI context kit in a repo. Resolves kit path dynamically — never hardcoded.'
---

# Setup context — {{REPO_NAME}}

Follow [`.cursor/commands/setup-context.md`](../../.cursor/commands/setup-context.md) and [`docs/command-rules.md`](../../docs/command-rules.md) → **Slash command discipline**.

- **Input:** `/setup-context <repo-path>`. Full path required if the workspace has more than one folder. If exactly one folder → use it. Never guess.
- **Kit path resolution (in order, never hardcoded):**
  1. `$env:AI_CONTEXT_KIT_PATH`
  2. `.ai-context-kit.json` in target repo (walk up), key `kitPath`
  3. Sibling scan for `context-kit/scaffold/scaffold-ai-context.mjs`
  4. **Ask** the user (paste path / clone / set env var). Stop.
- **Flow:** detect state → preview **Will apply** + **Will skip** tables → show exact scaffold command → **stop, confirm yes** → run → verify → offer to re-run the original `/command` that triggered this (do not auto-run).
- **Never** overwrite `AGENTS.md` / `CLAUDE.md` / `copilot-instructions.md` without explicit user opt-in.
- **Never** answer the caller's original command freehand after setup — always ask before re-running it.
- Persist resolved kit path only after asking (write `.ai-context-kit.json` or `setx AI_CONTEXT_KIT_PATH`).
