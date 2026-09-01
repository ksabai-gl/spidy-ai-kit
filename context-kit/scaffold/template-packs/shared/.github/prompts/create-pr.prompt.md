---
mode: 'agent'
description: 'Create a Bitbucket PR from the current feature branch into {{PR_BASE}}. Do not merge.'
---

# Create PR — {{REPO_NAME}}

Follow [`.cursor/commands/create-pr.md`](../../.cursor/commands/create-pr.md).

PR base: **{{PR_BASE}}**. Include Test scope / validation evidence. `/quality-gate` passed **or** explicit waive.

**HARD GATE:** Draft title/body + **files in PR** vs **files left out** → **stop**. User may change scope **now**. After **yes**: create the Bitbucket PR from this feature branch. Do **not** merge `origin/{{PR_BASE}}`. Do **not** merge the PR. If the branch is not on origin, stop and tell them `/push-code`. Do not `gh pr create`.
