---
mode: 'agent'
description: 'Generate e2e tests (not Vitest). Playwright/Cypress/Selenium per repo — confirm the runner before writing specs.'
---

# Generate e2e tests — {{REPO_NAME}}

Follow [`.cursor/commands/generate-e2e-tests.md`](../../.cursor/commands/generate-e2e-tests.md).

**{{E2E_TEST_RUNNER}}** under `test/` or e2e folder. Run: `{{E2E_TEST_CMD}}`.

**HARD GATE:** propose specs → **stop** → write after **yes / apply / go**.

**Run specs:** `/generate-e2e-tests run` prints the terminal command. `/generate-e2e-tests run yes` runs `node .cursor/scripts/run-tests.mjs` in the hook. Bare `/generate-e2e-tests` still starts the Agent. `address` reaches the Agent only after a failure. Read `.cursor/last-run/tests.json`. Do not re-run the script.

**Before you act:** Confirm the runner exists in **this** repo (`{{MANIFEST_FILE}}` + e2e folder). If it does not, stop with evidence — do not invent Playwright, Cypress, or Selenium. If it does, generate only for this ticket.
