# Cross-repo ticket - {{REPO_NAME}}

Use only when one Jira needs two or more Git repos. If only this repo changes, use `/analyze-ticket`.

Follow this file. Do not open `docs/` or other markdown, except each open repo's `AGENTS.md` and `{{MANIFEST_FILE}}`.

**Plans only.** Never write code, commit, push, or open a PR here. After approval, the user runs `/generate-code` inside each repo (workspace root = that folder).

**Two turns.** Turn 1 reads and reports, then stops. Turn 2 runs only after `yes / looks good / go` (or accepted corrections). Do not use the one-reply `/analyze-ticket` shortcut.

## Before you act

1. List the workspace folders. Name every repo this ticket needs and give each a Local status: **open**, **on disk** (cloned nearby, not in the workspace), or **not cloned**. If a required repo is not open, stop and say exactly what to do: add the folder, or clone it first and then add it. Do not invent repos or plan files in a repo that is not open. Do not add repos "just in case".
2. Read each open repo's `{{MANIFEST_FILE}}` and `AGENTS.md` once. Do not mix stacks. Ignore any parent-folder `AGENTS.md`.
3. The ticket is the paste below. A key or URL alone: fetch that issue only, using the same transport rules as `/analyze-ticket`. Do not open Confluence unless the ticket links a page, and read only that page. If a linked page contradicts Jira: ask once and stop.

## Turn 1 - report, then stop

1. **Type** - Bug / Support / Story.
2. **Jira** - headline and description facts, acceptance criteria restated.
3. **Search** - per open repo, search from the headline and description. Stop at 5 source matches per repo. Open only matching lines, never a file end to end. Write the matching paths or `none found`.
4. **Repos** - table: Repo | Role (producer / consumer / read-only) | Change this ticket? | Local status | Evidence. Any required repo not open: say what to do and stop.
5. **Sources** - Jira key, plus the Confluence page if one was linked, otherwise `none`.
6. **Gaps** - what you need from the user, if blocked.

End with: "Accept this reading, or send corrections? Wrong repo? Reply with the correct name." A correction updates the table only, then stop again. No per-repo plans in Turn 1.

## Turn 2 - one plan per repo

One plan and one PR per repo that changes. Read-only repos get no rows and no PR. Never mix one repo's files into another repo's plan.

For each repo:

| Section | What |
|---|---|
| Scope | IN / OUT / LIMITED. A plan with no OUT is rejected |
| Files to change | path, edit or new, why, depends on. Only files you opened, or a new file in a folder you opened. No test files |
| Plan | up to 6 steps |
| Assumption | `Assuming X, because <path>.` only when an opened file supports it, otherwise empty. If a wrong guess would change behaviour, an API, data, permissions, or security, ask instead |
| Ready | Yes, or No plus the one question and your suggested answer |

If a repo folder is not open: no rows, and write `folder not open - add it and re-run`.

**Roles and PRs**
- Producer: owns a new API or shared behaviour. Merges first. Any public API a host needs goes in the producer PR.
- Consumer: calls another repo's API. Its PR body says "Depends on" the producer PRs.
- Every PR title carries the same Jira key. Cross-link all PR URLs on the Jira.

**Merge order** (one numbered list for the whole ticket): 1 = no dependencies, then dependents. Libraries before the host app. Never merge a consumer before the producer's API exists in a version the consumer can install.

**Handoff** (the only files this command may write): when a repo is Ready: Yes and the user approved, write `docs/reports/<TICKET>-plan.md` in that repo, containing only that repo's rows in the table format above. `/generate-code` reads it there. Write one line per file: `Saved <repo>/docs/reports/<TICKET>-plan.md`. If Ready: No, do not write that repo's file.

Then: "Run `/generate-code` in each repo, in merge order."

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /cross-repo-ticket --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not invent numbers.

## Ticket

<!-- paste Jira + Confluence links or exports -->