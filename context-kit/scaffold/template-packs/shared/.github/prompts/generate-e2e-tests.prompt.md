---
mode: 'agent'
description: Generate e2e tests (not Vitest). Playwright/Cypress/Selenium per repo - confirm the runner before writing specs.
---
# Generate e2e tests - {{REPO_NAME}}

**E2e / automation only** - browser user flows. **Not** unit. **Not** integration.

| This command | Not this command |
|--------------|------------------|
| `/generate-e2e-tests` | `/generate-unit-tests` (hooks / utils) |
| **{{E2E_TEST_RUNNER}}** under `test/` | `/generate-integration-tests` (Vitest + MSW in `src/`) |

Run: `{{E2E_TEST_CMD}}` · Reference: **{{REFERENCE_REPO}}**

**HARD GATE:** If you would add or edit specs, print the Preview (**Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

**Run specs:** `/generate-e2e-tests` still starts the Agent so specs can be written. `/generate-e2e-tests run` prints `node .cursor/scripts/run-tests.mjs`. `/generate-e2e-tests run yes` runs that script in the hook. `/generate-e2e-tests address` reaches the Agent only after a failure. Read `.cursor/last-run/tests.json`. Do not re-run the script.

**Before you act:** Confirm **{{E2E_TEST_RUNNER}}** is really a dependency in `{{MANIFEST_FILE}}` for **this** repo and that an e2e/spec folder exists. If it does not, stop and say so with evidence - do not invent Playwright, Cypress, or Selenium. If it does, generate only for in-scope user journeys (not extra specs). If a spec **fails against existing app code**, keep the failure in the report - do not change production or skip the spec to go green.

**Playwright repo:** read `playwright.config.ts` and the fixtures file, and follow [`docs/testing/playwright-standards.md`](../../docs/testing/playwright-standards.md) - `await` every `expect`, web-first assertions, assert the outcome, `--retries=0 --repeat-each=3` on the new spec, and 0 tests run = fail.

## Scope

<!-- AC / flow -->
