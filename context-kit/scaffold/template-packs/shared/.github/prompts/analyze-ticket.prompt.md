---
mode: 'agent'
description: 'Two-turn ticket analysis. Reading then plan. Tables only. No code.'
---

# Analyze ticket — {{REPO_NAME}}

Follow [`.cursor/commands/analyze-ticket.md`](../../.cursor/commands/analyze-ticket.md) and [`docs/command-rules.md`](../../docs/command-rules.md).

- **Turn 1:** six-section reading (Ticket / This repo / Repos / Sources / Assumptions+Question / Confirm). Tables only. Stop.
- **Turn 2:** five-section plan (Scope / Files / Plan / Assumptions / Ready+Next). Tables only. No code. No tests.
- Ask **one** question at a time, only if a wrong choice hits behaviour / API / data / permissions / security.
- Never plan work in a repo that isn't open. Never invent files or repos.
- Do not plan tests — that's `/generate-unit-tests`.
