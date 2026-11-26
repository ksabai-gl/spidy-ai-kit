---
mode: 'agent'
description: Quality gate, code review, and final report in one script. No model.
---

# Check - {{REPO_NAME}}

**No model.** One script runs **quality gate -> code review -> final report** on the changed files. Bare `/check` prints the command; `/check yes` runs it in the hook and writes the review and report PDFs. `/check address` is the only path that starts the agent, and only to look at a failure.

| You type | Script |
|---|---|
| `/check` | `node .cursor/scripts/run-check.mjs` (prints the line to copy) |
| `/check yes` | `node .cursor/scripts/run-check.mjs --apply` |
| `/check address` | Agent looks at the last failure, previews fixes, waits for yes |

## What the script does

| Step | Stops when |
|---|---|
| 1. `run-quality-gate.mjs` - lint, format check, typecheck, test, build, audit | any check fails -> **stop** (fix with `address`, or reply "continue anyway" and re-run with `--waive-gate`) |
| 2. `code-review-scan.mjs` - score out of 100, target 85, merge line | **Critical > 0 -> stop: do not merge** |
| 3. `run-final-report.mjs` - plan, gate, tests, token table | - |

With `--apply`: step 2 also writes `docs/reports/code-review.md` + PDF, and step 3 writes `docs/reports/<TICKET>-final-report.md` + PDF. A waived gate or a High finding is written into the report.

Same steps as `/quality-gate`, `/code-review`, `/final-report` - those still work one by one.

Next: `/ship`
