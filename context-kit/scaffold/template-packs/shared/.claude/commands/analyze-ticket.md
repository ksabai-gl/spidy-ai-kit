# Analyze ticket — {{REPO_NAME}}

Follow [`.cursor/commands/analyze-ticket.md`](../../.cursor/commands/analyze-ticket.md) and [`docs/command-rules.md`](../../docs/command-rules.md).

- **Turn 1:** six-section reading (Ticket / This repo / Repos / Sources / Assumptions+Question / Confirm). Tables only. Stop.
- Headline and description already in the message: use that text. Do not call Jira or Confluence. Fetch Jira only for a key alone, or when a needed fact was not pasted.
- **Turn 2:** plan tables + when **Ready: Yes** write `docs/reports/<TICKET>-plan.md` (see [docs/testing/ticket-plan.md](../../docs/testing/ticket-plan.md)).
- Ask **one** question at a time, only if a wrong choice hits behaviour / API / data / permissions / security.
- Never plan work in a repo that isn't open. Never invent files or repos.
- Do not plan tests — that's `/generate-unit-tests`.
- Burn less: skip Confluence when Jira is enough; don't paste full ticket bodies.
