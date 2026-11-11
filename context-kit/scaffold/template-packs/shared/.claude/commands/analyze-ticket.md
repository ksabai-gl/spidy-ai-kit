# Analyze ticket — {{REPO_NAME}}

Follow [`.cursor/commands/analyze-ticket.md`](../../.cursor/commands/analyze-ticket.md). Do not open `docs/` or other markdown.

- Headline and description: plan in this reply. Do not call Jira, Confluence, or MCP.
- One question only if a wrong choice would change behaviour, an API, data, permissions, or security. Then stop. The plan is the next reply, after the answer.
- A key or URL alone: fetch that issue first, then the same rule. If it has attachments, read up to 3 PDFs, images, or tables and use only facts that change the plan. If it has none, skip and continue. Do not invent file contents. A pasted headline and description: do not download attachments.
- A pasted repo path is where to search. Stop at 5 source matches. Open only those matching lines. Do not open `docs/` or other `.md` files. Do not read a file end to end. Do not open a file again in this plan. After yes, `/generate-code` reads those lines once. Do not ask for this repo's path.
- When Ready: Yes, write `docs/reports/<TICKET>-plan.md`.
- Assumption: one line `Assuming X, because <path>` when you actually assumed something. Otherwise leave it empty. Ask instead if a wrong guess would change behaviour, an API, data, permissions, or security.
- Never invent files, steps, or behaviour the ticket did not ask for. If the opened file already does it, say `already done` and plan no change. No redundant edits. A path you did not open is not in the plan. Ready: Yes only when every file and step is backed by the paste or an opened file. Do not plan tests.
