---
name: api
description: Use when editing API clients or handlers under src/api. Do not use for UI components.
---

# API area — {{REPO_NAME}}

Follow root `AGENTS.md`.

- Do not invent endpoints, clients, or MSW handlers that are not in this repo.
- Prefer an existing query or client pattern before adding a new one.
- Ticket work uses `/analyze-ticket`, then `/generate-code`, in `.claude/commands/`.
