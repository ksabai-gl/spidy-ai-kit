---
mode: 'agent'
description: 'Plan from a pasted headline and description in one reply. Ask only when blocked. No code.'
---

# Analyze ticket — {{REPO_NAME}}

Follow this file. Do not open `docs/` or other markdown.

**Plan in one reply when the paste is enough.** Never write code.

## Paste

A headline and a description (acceptance criteria count) are the ticket. Do not call Jira, Confluence, or MCP.

A key or URL alone: fetch that issue only. Use `JIRA_TRANSPORT` when it is already set (`rest` → `node tools/ai-kit/fetch-jira-issue.mjs <KEY>`, `mcp` → this issue only). If that fetch has no description, read Steps to Reproduce and the comments once. If those are empty too, ask once. Do not read them again, and do not open Confluence.

If that issue has attachments, read up to 3 that are a PDF, an image, or a table. Use only the facts that change the plan, and name the file. Do not paste the file. If it has no attachments, skip this and continue. Do not ask about a missing attachment. Do not invent file contents. A headline and description already in the message: do not download attachments.

## Search

A pasted repo path is where to search. From the headline and description, search that repo. Stop at 5 source matches. Open only those matching lines. Do not read a file end to end. Do not open `docs/`, command files, `AGENTS.md`, or any other `.md` unless the ticket names that file. Do not open a file again in this plan. After yes, `/generate-code` reads those lines once.

Do not ask for this repo's path. Ask for a path only when the change is in a repo that is not this checkout (path, or `skip`).

If the paste also describes a UI or a service this repo does not contain: ask once, "Paste only the part for this repo, or say the other part is out of scope." Do not open the other repo.

## Question

One question only if a wrong choice would change behaviour, an API, data, permissions, or security. Do not ask when an open file already shows the pattern.

If you ask: print Ticket, the paths you found, and that one question. Stop. No plan. After the answer, write the plan from the paste, that answer, and files you opened. Do not fetch again. Do not search again.

## Accurate

`/generate-code` follows this plan. A wrong row is a wrong edit.

- Ticket: facts from the paste only. Do not add behaviour the ticket did not ask for.
- Paths and Files to change: only a file you opened, or a new file in a folder you opened. If you did not open it, it is not in the plan.
- Each step is one ticket fact and one of those files. No extra step. If the opened file already does what the ticket asks, say `already done` and do not plan a change. Do not add a redundant or "nice to have" edit.
- Ready: Yes only when that is true. If a needed file or fact is missing, ask the one question or set Ready: No. Do not save the plan file.
- Assumption stays empty unless the cited file shows that choice. An assumption is not a new requirement.

## Plan — same reply when there is no question

| Section | What |
|---|---|
| Ticket | Key, type, 2–3 facts from the paste |
| Paths | file → one line how it works today. Only paths you opened. `none found` if nothing matches |
| Scope | IN / OUT. Other repos = OUT unless that repo is open and the user included that part |
| Files to change | path, edit or new, why in a few words. Existing folder only. No test files. No unopened repo |
| Plan | ≤ 6 steps |
| Assumption | One line only when you decided something the user did not say and a file supports it: `Assuming X, because <path>.` Otherwise leave this row empty. If a wrong guess would change behaviour, an API, data, permissions, or security, ask instead |
| Ready | Yes, or No plus the one question |
| Next | `/generate-code` |

When Ready: Yes, write `docs/reports/<TICKET>-plan.md` from these rows only. One line: `Saved docs/reports/<TICKET>-plan.md`. If Ready: No, do not write the file.

## Do not

- Invent files, repos, acceptance criteria, or Confluence pages.
- Ask a question and also print the plan in that reply.
- Fetch Jira when the paste already has a headline and a description.
- Plan tests, `AGENTS.md` edits, or work in a repo that is not open.
- Fill a section that has nothing to say. Write `none` instead of a guess. Leave Assumption empty when nothing was assumed.

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /analyze-ticket --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers.
