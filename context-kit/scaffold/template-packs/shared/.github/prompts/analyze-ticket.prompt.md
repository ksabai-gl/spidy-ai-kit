---
mode: 'agent'
description: 'Plan from a pasted headline and description in one reply. Ask only when blocked. No code.'
---

# Analyze ticket — {{REPO_NAME}}

Follow this file. Do not open `docs/` or other markdown. Never write code.

## Paste

Headline + description = the ticket. Do not call Jira, Confluence, or MCP. Do not download attachments.

Key or URL alone: fetch that issue only (`JIRA_TRANSPORT`: `rest` → `node tools/ai-kit/fetch-jira-issue.mjs <KEY>`, `mcp` → this issue only). No description: read Steps to Reproduce and comments once. Still empty: ask once. Do not open Confluence. Attachments: up to 3 PDF, image, or table files. Use only facts that change the plan. Name the file. Do not paste it. None: skip.

## Search

Search the pasted repo. Stop at 5 source matches. Open matching lines only. Do not read a file end to end. Do not open `docs/`, command files, `AGENTS.md`, or other `.md` unless the ticket names that file. Do not reopen a file.

Do not ask for this repo's path. Another repo: ask for a path, or `skip`. UI or a service this repo does not contain: ask once, "Paste only the part for this repo, or say the other part is out of scope."

## Blocked

One question only if a wrong choice would change behaviour, an API, data, permissions, or security. Skip it when an open file already shows the pattern.

```
<KEY> | Blocked
Gaps: <what is missing>
Context: <one path>
Question: <one question>
```

Omit Context when Gaps already names the path. Stop. No plan. No plan file. No `/generate-code` line. After the answer, write the plan from the paste, that answer, and files already opened. Do not fetch or search again.

## Plan

Same reply when nothing is blocked. `/generate-code` edits only these rows.

Facts from the paste only. A file must be one you opened, or a new file in a folder you opened. No test files. No `AGENTS.md`. No unopened repo. ≤ 6 steps. One ticket fact per step. `already done` means no change. Assume only when a file shows it. A guess that would change behaviour, an API, data, permissions, or security is Blocked instead. Omit empty lines. Do not invent files, repos, or acceptance criteria.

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

Run `node .cursor/hooks/token-usage-summarize.mjs --command /analyze-ticket --latest`. Paste only the rows it prints. No rows: omit. Do not invent numbers.
