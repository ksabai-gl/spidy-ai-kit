# Generate integration tests — {{REPO_NAME}}

**Integration tests only** — component + provider + MSW (modules wired together). **Not** unit. **Not** e2e.

| This command | Not this command |
|--------------|------------------|
| `/generate-integration-tests` | `/generate-unit-tests` (hooks / utils only) |
| **{{UNIT_TEST_RUNNER}}** + MSW in `src/` | `/generate-e2e-tests` (browser automation) if the repo has e2e |

Import: **{{TEST_IMPORT}}**. Run: `{{UNIT_TEST_CMD}}`

Same runner as unit tests. Different **scope**: render a real component/provider, hit the MSW seam, assert user-visible / public-ref behavior.

**HARD GATE:** Print the Preview (which test files / assertions **Will apply** vs **Will ignore**) → **stop**. Write only the “Will apply” rows after **yes / apply / go**.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md). Re-read `AGENTS.md`. If there is no wired UI/provider change, say what you checked and **stop**. Do not invent components. Do not add extra specs for untouched flows. If a new test fails against existing production code, keep the failure in the report — do not patch `src/` to go green.

End with [docs/testing/quality-report.md](../../docs/testing/quality-report.md).

## Scope

<!-- component / provider / flow -->
