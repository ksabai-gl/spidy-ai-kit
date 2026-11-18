---
description: Quality gate
---

# Quality gate — {{REPO_NAME}}

Run only checks for files in `git diff --name-only {{PR_BASE}}...HEAD`. Do not fix files outside the diff.

{{QUALITY_GATE_CHECKLIST}}

One pass/fail table. No browser and no Storybook.
