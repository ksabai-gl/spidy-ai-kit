# Analyze ticket — {{REPO_NAME}}

Follow this file. Do not open `docs/` or other markdown.

**Plan in one reply when the paste is enough.** Never write code.

## Paste

A headline and a description (acceptance criteria count) are the ticket. Do not call Jira, Confluence, or MCP, and do not download attachments.

A key or URL alone: fetch that issue only. Use `JIRA_TRANSPORT` when it is already set (`rest` → `node tools/ai-kit/fetch-jira-issue.mjs <KEY>`, `mcp` → this issue only). If that fetch has no description, read Steps to Reproduce and the comments once. If those are empty too, ask once. Do not read them again, and do not open Confluence.

If that issue has attachments, read up to 3 that are a PDF, an image, or a table. Use only the facts that change the plan, and name the file. Do not paste the file or invent its contents. If it has no attachments, skip this without asking.

## Search

A pasted repo path is where to search. From the headline and description, search that repo. Stop at 5 source matches. Open only those matching lines. Do not read a file end to end. Do not open `docs/`, command files, `AGENTS.md`, or any other `.md` unless the ticket names that file. Do not open a file again in this plan. After yes, `/generate-code` reads those lines once.

Do not ask for this repo's path. Ask for a path only when the change is in a repo that is not this checkout (path, or `skip`).

If the paste also describes a UI or a service this repo does not contain: ask once, "Paste only the part for this repo, or say the other part is out of scope." Do not open the other repo.

## Question

One question only if a wrong choice would change behaviour, an API, data, permissions, or security. Do not ask when an open file already shows the pattern.

If you ask: print Ticket, the paths you found, and that one question. Stop. No plan in that reply. After the answer, write the plan from the paste, that answer, and files you opened. Do not fetch or search again.

## Accurate

`/generate-code` follows this plan. A wrong row is a wrong edit.

- Ticket: facts from the paste only. Do not add behaviour the ticket did not ask for.
- Paths and Files to change: only a file you opened, or a new file in a folder you opened. If you did not open it, it is not in the plan.
- Each step is one ticket fact and one of those files. No extra, redundant, or "nice to have" step. If the opened file already does what the ticket asks, write `already done` and plan no change.
- Ready: Yes only when all of the above is true. If a needed file or fact is missing, ask the one question or set Ready: No.
- Assumption stays empty unless the cited file shows that choice. An assumption is not a new requirement.
- Never invent files, repos, acceptance criteria, or Confluence pages. A section with nothing to say gets `none`, not a guess.

## Plan — same reply when there is no question

| Section | What |
|---|---|
| Ticket | Key, type, 2–3 facts from the paste |
| Paths | file → one line how it works today. Only paths you opened. `none found` if nothing matches |
| Scope | IN / OUT. Other repos = OUT unless that repo is open and the user included that part |
| Files to change | path, edit or new, why in a few words. Existing folder only. No test files, no `AGENTS.md`, no unopened repo |
| Plan | ≤ 6 steps |
| Assumption | `Assuming X, because <path>.` only when you decided something the user did not say and a file supports it. Otherwise empty. If a wrong guess would change behaviour, an API, data, permissions, or security, ask instead |
| Ready | Yes, or No plus the one question |
| Next | `/generate-code` |

When Ready: Yes, write `docs/reports/<TICKET>-plan.md` from these rows only. One line: `Saved docs/reports/<TICKET>-plan.md`. If Ready: No, do not write the file.

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /analyze-ticket --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers.