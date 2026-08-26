---
mode: 'agent'
description: 'Open a PR with a real description. Base branch {{PR_BASE}}.'
---

# Create PR — {{REPO_NAME}}

Follow [`.cursor/commands/create-pr.md`](../../.cursor/commands/create-pr.md).

PR base: **{{PR_BASE}}**. Include Test scope / validation evidence in the body. `/quality-gate` passed **or** explicit waive. Failed gate + this command is not a waive. Do not invent Sonar CLI.

**HARD GATE:** Draft the PR → **stop**. Open it only after **yes / apply / go**. After yes: fetch / pull / merge `origin/{{PR_BASE}}` before push. Stop on conflicts.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — N/A in the PR body only with evidence from this repo. Do not invent CI jobs or extra commands.
