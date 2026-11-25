---
mode: 'agent'
description: 'Backend {{COPILOT_STACK_LABEL}} - quality-gate. No UI steps.'
---
# Quality gate - {{REPO_NAME}}

Check changed files only. Do not check the rest of the repo. Do not fix files outside that set.

Changed files are the union of staged (`git diff --name-only --cached`), unstaged (`git diff --name-only`), untracked (`git ls-files --others --exclude-standard`), and commits (`git diff --name-only {{PR_BASE}}...HEAD`). Staged-only is not enough. Unstaged and untracked ticket files count.

{{QUALITY_GATE_CHECKLIST}}

Print one table. A skip must say why. Do not skip a check only because the file is uncommitted.

| Check | Result | Why |
|---|---|---|
| name | pass, fail, or skipped | reason |

Then one suggestion, and end every reply with Next.

- Every reply, pass or fail: `Next: /quality-gate address or /code-review`
- No changed files: say there is nothing to check. Do not call that a pass.

No browser and no Storybook.
