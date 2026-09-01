---
mode: 'agent'
description: 'Update lasting repo AI context (AGENTS.md + Copilot mirrors). Leads only.'
---

# Update context — {{REPO_NAME}}

Follow [`.cursor/commands/update-context.md`](../../.cursor/commands/update-context.md).

- Update **`AGENTS.md` first**, then Copilot mirrors
- Minimal diff
- Not for one-ticket scope (use refine-analysis)
- [docs/command-rules.md](../../docs/command-rules.md): do not invent files or tools that are not in this repo. **HARD GATE:** Preview files (**Will apply** vs **Will ignore**) → **stop** → edit only “Will apply” after **yes / apply / go**.
