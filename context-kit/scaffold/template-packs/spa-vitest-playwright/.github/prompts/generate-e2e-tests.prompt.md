---
mode: 'agent'
description: 'Generate e2e tests (not Vitest). Playwright/Cypress/Selenium per repo.'
---

# Generate e2e tests — {{REPO_NAME}}

Follow [`.cursor/commands/generate-e2e-tests.md`](../../.cursor/commands/generate-e2e-tests.md).

**{{E2E_TEST_RUNNER}}** under `test/` or e2e folder. Run: `{{E2E_TEST_CMD}}`.

**HARD GATE:** propose specs → **stop** → write after **yes / apply / go**.

**Before you act:** Confirm the runner exists in **this** repo (`package.json` + e2e folder). If it does not, stop with evidence — do not invent Playwright/Cypress. If it does, generate only for this ticket.
