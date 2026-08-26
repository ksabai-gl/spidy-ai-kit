---
mode: 'agent'
description: 'Run this repo’s lint/format/test/build. Report; fix or continue-despite-fail only after explicit yes.'
---

# Quality gate — {{REPO_NAME}}

Follow [`.cursor/commands/quality-gate.md`](../../.cursor/commands/quality-gate.md) and [docs/testing/validation-gate.md](../../docs/testing/validation-gate.md).

**Separate from `/code-review`.** Open `package.json` now — use current scripts, not a remembered list. Run lint / format-if-present / test / build. Output a pass/fail table.

If anything fails: propose the smallest fix → **stop**. Edit only after **yes / apply / go**. Continue to `/code-review` with failures **only** if the user says so **explicitly** (“continue anyway” / “proceed with failures”). `yes` alone means fix, not waive. Do not invent Prettier or `sonar-scanner`. Do not patch `src/` to make tests pass unless the user approved that product fix.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md)
