---
description: Generate code
---

# Generate code — {{REPO_NAME}}

Backend service only. Edit `src/main/java` (and this repo's resources if the plan named them). No React, no MSW, no Storybook, no new Node tooling.

Follow this file. Open `docs/command-rules.md` only if a rule here is unclear.

**Not approval to edit.** Preview → stop → wait for `yes`. Then edit only the previewed files.

## Plan

Use the first hit: this chat's plan, else `docs/reports/<TICKET>-plan.md`. Read only the Files rows and the matching lines in those files. Do not read a class end to end. Do not re-fetch Jira. If the plan is missing, stop and say run `/analyze-ticket`. If a listed path does not exist and the plan did not say `new`, stop. Do not invent the file or the edit. Do not add work the plan did not name. If the plan says `already done` or lists no file to change, stop and do not edit.

Read `AGENTS.md` once per chat. Re-read only after `/update-context`.

## Preview (stop)

| File | Change | Why | Existing class |
|---|---|---|---|
| `src/main/java/...` | edit / new | ≤ 10 words | path |

Will skip: tests, UI, files not in the plan.

`Reply yes to apply.` Then stop.

## After yes

Edit only the Will apply rows. Match an existing class in this repo. No new layer if one already exists. No tests (that is `/generate-unit-tests`).

Then:

| File | What changed |
|---|---|
| path | one line |

Next: `/generate-unit-tests` if a service or mapper changed, else `/quality-gate`.

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /generate-code --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers.
