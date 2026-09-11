---
mode: 'agent'
description: 'Create a Bitbucket PR from the current feature branch. User picks base ({{PR_BASE}} or master for hotfix). Do not merge.'
---

# Create PR — {{REPO_NAME}}

Follow [`.cursor/commands/create-pr.md`](../../.cursor/commands/create-pr.md).

**Turn 1:** Ask one question — base branch? `A) {{PR_BASE}} (normal)` / `B) master (hotfix)` / `value`. Default follows branch name (`hotfix/*` → master). Stop.

**Turn 2 (HARD GATE):** Draft title/body + target base + **files in PR** vs **files left out** → **stop**. User may change scope/base **now**. After **yes**: create the Bitbucket PR from this feature branch. Do **not** merge `origin/<base>`. Do **not** merge the PR. If the branch is not on origin, stop and tell them `/push-code`. Do not `gh pr create`. Hotfix → user back-merges to `{{PR_BASE}}` manually after merge.
