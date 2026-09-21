---
applyTo: "src/api/**"
---

# API area — {{REPO_NAME}}

Follow root [`AGENTS.md`](../../AGENTS.md) and any `src/api/AGENTS.md`.

- Do not invent endpoints, clients, or MSW handlers that are not in this repo.
- Prefer existing query / client patterns before adding new ones.
- Ticket work: use `/analyze-ticket` then `/generate-code` prompts under `.github/prompts/` (full bodies — same as Cursor).
