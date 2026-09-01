---
mode: 'agent'
description: 'Integration tests only — component + provider + MSW. Not unit. Not e2e.'
---

# Generate integration tests — {{REPO_NAME}}

Follow [`.cursor/commands/generate-integration-tests.md`](../../.cursor/commands/generate-integration-tests.md).

**HARD GATE:** Print Preview (which tests **Will apply** vs **Will ignore**) → **stop** → write only “Will apply” after **yes / apply / go**.

- **{{UNIT_TEST_RUNNER}}** + MSW in `src/`
- Import from **{{TEST_IMPORT}}**
- Run: `{{UNIT_TEST_CMD}}`
- Render component/provider; assert public contract / user-visible behavior
- **Do not** write hook-only tests here (that is `/generate-unit-tests` — only if this ticket changed a hook/util)
- **Do not** write browser automation here. Mention `/generate-e2e-tests` **only if** this repo has an e2e runner (`package.json`)
- If no wired UI/provider change: cite what you checked and stop — do not invent tests or skip with N/A without evidence
- If a new test **fails against existing production code**: keep the failure, add it to the report. Do **not** change `src/` (except the new test files), weaken assertions, or `.skip` to go green.
- End with [docs/testing/quality-report.md](../../docs/testing/quality-report.md) — do not invent time/token/coverage numbers.
