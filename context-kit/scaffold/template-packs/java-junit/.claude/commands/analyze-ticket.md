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

Do not ask for this repo's path.

## Blocked

One question only if a wrong choice would change behaviour, an API, data, permissions, or security. Skip it when an open class already shows the pattern.

```
<KEY> | Blocked
Gaps: <what is missing>
Context: <one path>
Question: <one question>
```

Omit Context when Gaps already names the path. Stop. No plan. No plan file. No `/generate-code` line. After the answer, write the plan from the paste, that answer, and classes already opened. Do not fetch or search again.

## Plan

Same reply when nothing is blocked. `/generate-code` edits only these rows.

Facts from the paste only. A file must be one you opened, or a new file in a folder you opened. No test files. No unopened repo. UI stays OUT. ≤ 6 steps. One ticket fact per step. `already done` means no change. Assume only when a class shows it. A guess that would change behaviour, an API, data, permissions, or security is Blocked instead. Omit empty lines. Do not invent files, repos, or acceptance criteria.

```
Plan: <one line>
Status: Ready

| Scope | Items |
|---|---|
| IN | ... |
| OUT | ... |

| File | Action | Change |
|---|---|---|
| path | new or edit | change |

Steps:
1. ...

Assume:
- X, because path

Next: /generate-code
```

Omit Assume when nothing was assumed. Omit an `already done` row when nothing is done.

Status: Ready → write `docs/reports/<TICKET>-plan.md` with this same text. One line: `Saved docs/reports/<TICKET>-plan.md`.

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /analyze-ticket --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers.
