# Create PR — {{REPO_NAME}}

**Follow** [`.cursor/commands/create-pr.md`](../../.cursor/commands/create-pr.md).

`/quality-gate` this session: passed, **or** explicit waive (“continue anyway”). Do not invent `sonar-scanner`. Failed gate + this command is **not** a waive. Sonar = CI after push if this repo has it. `/code-review` is separate.

**HARD GATE:** draft the PR → **stop** → open after **yes / apply / go**. After yes: fetch / pull / merge `origin/{{PR_BASE}}` before push. Stop on conflicts.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — N/A in the PR body only with evidence from this repo. Do not invent CI jobs or extra commands.
