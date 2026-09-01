---
mode: 'agent'
description: 'Unit tests only — hooks/utils. Not integration. Not e2e.'
---

# Generate unit tests — {{REPO_NAME}}

Follow [`.cursor/commands/generate-unit-tests.md`](../../.cursor/commands/generate-unit-tests.md).

**HARD GATE:** Print Preview (which tests **Will apply** vs **Will ignore**) → **stop** → write only “Will apply” after **yes / apply / go**.

- **{{UNIT_TEST_RUNNER}}** in `src/`
- Import from **{{TEST_IMPORT}}**
- Run: `{{UNIT_TEST_CMD}}`
- **Do not** write full-component/provider tests here (that is `/generate-integration-tests` — only if this ticket changed wired UI)
- **Do not** write browser tests here. Mention `/generate-e2e-tests` **only if** this repo has an e2e runner (`package.json`)
- If no new/changed unit: cite what you checked and stop — do not invent tests or skip with N/A without evidence
- If a new test **fails against existing production code**: keep the failure, add it to the report. Do **not** change `src/` (except the new test files), weaken assertions, or `.skip` to go green.
- End with [docs/testing/quality-report.md](../../docs/testing/quality-report.md) — do not invent time/token/coverage numbers.
