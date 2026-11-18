---
description: Analyze ticket
---

# Analyze ticket — {{REPO_NAME}}

This repo is a **backend service**. Plan only this service. Never write code. Do not open a UI repo. Do not use React, hooks, MSW, or Storybook.

Follow this file. Do not open `docs/` or other markdown.

## Paste

Headline + description (acceptance criteria count) = the ticket. Do not call Jira, Confluence, or MCP.

Key or URL alone → fetch that issue only, then continue. If that fetch has no description, read Steps to Reproduce and the comments once. If those are empty too, ask once. Do not read them again, and do not open Confluence. If that issue has attachments, read up to 3 PDFs, images, or tables and use only facts that change the plan. If it has none, skip and continue. Do not invent file contents. A pasted headline and description: do not download attachments.

If the paste also describes UI work: ask once — "Paste only the backend part for this service, or say the UI is out of scope." Stop. Do not plan the UI. Do not open the SPA.

## Search

A pasted repo path is where to search. From the headline and description, stop at 5 source matches. Open only the matching lines in the controller, service, or repository. Do not open `docs/` or other `.md` files. Do not read a class end to end. Do not open a file again in this plan. After yes, `/generate-code` reads those lines once.

No question if a class already shows the pattern. One question only if a wrong choice would change behaviour, an API, data, permissions, or security. Do not ask for this repo's path.

## Plan — same reply when there is no question

| Section | What |
|---|---|
| Ticket | Key, type, 2–3 facts from the paste |
| Paths | Class → one line how it works today |
| Scope | IN / OUT. UI and other repos = OUT unless the user pasted that part and that repo is open |
| Files | `src/main/java/...` edit or new. No test files. No unopened repo |
| Steps | ≤ 6 |
| Assumption | One line `Assuming X, because <path>.` only when you actually assumed it. Otherwise leave empty. Ask instead if a wrong guess would change behaviour, an API, data, permissions, or security |
| Ready | Yes, or No plus the one question |
| Next | `/generate-code` |

If you asked a question: stop. No plan in that reply. After the answer, write the plan from the paste, that answer, and classes you opened. Do not fetch again. Do not search again.

`/generate-code` follows this plan. Ticket facts come from the paste only. Every file was opened, or is a new file in a folder you opened. Each step is one ticket fact and one of those files. If that class already does what the ticket asks, say `already done` and do not plan a change. No redundant edits. Ready: Yes only when that is true. Otherwise ask or set Ready: No and do not save the plan. Assumption stays empty unless that class shows the choice. An assumption is not a new requirement.

When Ready: Yes, write `docs/reports/<TICKET>-plan.md` and say `Saved docs/reports/<TICKET>-plan.md`.

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /analyze-ticket --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers.
