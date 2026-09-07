# Generate unit tests — {{REPO_NAME}}

**Unit tests only** — hooks, utils, pure functions. **Not** full UI trees. **Not** e2e.

| This command | Not this command |
|--------------|------------------|
| `/generate-unit-tests` | `/generate-integration-tests` (component + provider + MSW) |
| **{{UNIT_TEST_RUNNER}}** in `src/` | `/generate-e2e-tests` (browser / Playwright) if the repo has e2e |

Import: **{{TEST_IMPORT}}**. Run: `{{UNIT_TEST_CMD}}`

**HARD GATE:** Print the Preview (which test files / assertions **Will apply** vs **Will ignore**) → **stop**. Write only the “Will apply” rows after **yes / apply / go**.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md). Re-read `AGENTS.md`. If there is no new/changed unit to test, say what you checked and **stop**. Do not invent tests. Do not duplicate assertions already covered next to the same file. If a new test fails against existing production code, keep the failure in the report — do not patch `src/` to go green.

Propose **only** the units this ticket changed. No extra test files “for completeness.”

**Changed-files-only (rule 0.A / 0.C):** Test scope = `git diff --name-only {{PR_BASE}}...HEAD` filtered to unit-testable files (hooks, utils, pure functions). Run the runner scoped to those test files, not the full suite. Report coverage of **changed files only** in the Benchmark (rule 0.B).

End with [docs/testing/quality-report.md](../../docs/testing/quality-report.md).

## Scope

<!-- paths / functions -->
