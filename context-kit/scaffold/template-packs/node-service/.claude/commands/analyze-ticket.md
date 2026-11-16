---
description: Analyze ticket
---

# Analyze ticket — {{REPO_NAME}}

Backend only (node-service). the server entry, routes, controllers, and services under `src/`. Do not plan `src/components` or Storybook.

Follow this file. Do not open `docs/` or other markdown. Never write code.

## Paste

Headline + description = the ticket. Do not call Jira, Confluence, or MCP.

Key or URL alone → fetch that issue only. If that fetch has no description, read Steps to Reproduce and the comments once. If those are empty too, ask once. Do not read them again. If it has attachments, read up to 3 PDFs, images, or tables and use only facts that change the plan. If it has none, skip and continue. Do not invent file contents. A pasted headline and description: do not download attachments.

If the paste also describes UI work: ask once — "Paste only the backend part for this repo, or say the UI is out of scope." Stop. Do not open the UI repo.

## Search

A pasted repo path is where to search. From the headline and description, stop at 5 source matches. Open only the matching source lines. Do not open `docs/` or other `.md` files. Do not read a file end to end. Do not open a file again in this plan. After yes, `/generate-code` reads those lines once. the server entry, routes, controllers, and services under `src/`. Do not plan `src/components` or Storybook.

No question if the code already shows the pattern. One question only if a wrong choice would change behaviour, an API, data, permissions, or security.

## Plan — same reply when there is no question

| Section | What |
|---|---|
| Ticket | 2–3 facts from the paste |
| Paths | file → one line |
| Scope | IN / OUT. UI = OUT unless this repo owns it |
| Files | paths in this repo only. No test files |
| Steps | ≤ 6 |
| Assumption | One line `Assuming X, because <path>.` only when you actually assumed it. Otherwise leave empty. Ask instead if a wrong guess would change behaviour, an API, data, permissions, or security |
| Next | `/generate-code` |

A question → stop with no plan. After the answer, write the plan from the paste, that answer, and files you opened. Do not search again.

`/generate-code` follows this plan. Ticket facts come from the paste only. Every file was opened, or is a new file in a folder you opened. Each step is one ticket fact and one of those files. If that file already does what the ticket asks, say `already done` and do not plan a change. No redundant edits. Ready: Yes only when that is true. Otherwise ask or do not save the plan. Assumption stays empty unless that file shows the choice. An assumption is not a new requirement.

Ready: Yes → write `docs/reports/<TICKET>-plan.md`.

## Benchmark

Before token rows: `node .cursor/hooks/token-usage-summarize.mjs --command /analyze-ticket --latest`. Paste what it prints. Do not invent numbers.
