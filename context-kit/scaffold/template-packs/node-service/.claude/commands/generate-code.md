---
description: Generate code
---

# Generate code — {{REPO_NAME}}

the server entry, routes, controllers, and services under `src/`. Do not plan `src/components` or Storybook.

**Not approval to edit.** Preview → stop → wait for yes.

Plan: this chat, else `docs/reports/<TICKET>-plan.md`. Read only the matching lines in those files. Do not read a file end to end. Do not re-fetch Jira. If a listed path does not exist and the plan did not say `new`, stop. Do not invent the file or the edit. Do not add work the plan did not name. If the plan says `already done` or lists no file to change, stop and do not edit.

| File | Change | Why |
|---|---|---|
| path from the plan | edit / new | ≤ 10 words |

No tests in this command. No React files. After yes, edit only the previewed rows.

Next: `/generate-unit-tests`.

## Benchmark

`node .cursor/hooks/token-usage-summarize.mjs --command /generate-code --latest`
