---
mode: 'agent'
description: 'Push the current feature branch to origin. Do not merge the PR base. Do not open a PR.'
---

# Push code — {{REPO_NAME}}

Follow [`.cursor/commands/push-code.md`](../../.cursor/commands/push-code.md).

**HARD GATE:** Show **Will push** vs **Will ignore** + commits + exact `git push` → **stop**. User may drop files **now**. Do not push unasked `.md` or extras. Push only “Will push” after **yes / apply / go**. No `--force`. No merge of `origin/{{PR_BASE}}`. Then tell them to run `/create-pr`.
