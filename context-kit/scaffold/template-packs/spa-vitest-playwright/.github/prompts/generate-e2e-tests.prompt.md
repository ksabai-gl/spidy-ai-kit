---
mode: 'agent'
description: 'Generate e2e tests (not Vitest). Playwright/Cypress/Selenium per repo.'
---
# Generate e2e tests - {{REPO_NAME}}

**E2e / automation only** - browser user flows. **Not** unit. **Not** integration.

| This command | Not this command |
|--------------|------------------|
| `/generate-e2e-tests` | `/generate-unit-tests` (hooks / utils) |
| **{{E2E_TEST_RUNNER}}** under `test/` | `/generate-integration-tests` (Vitest + MSW in `src/`) |

Run: `{{E2E_TEST_CMD}}` · Reference: **{{REFERENCE_REPO}}**

**HARD GATE:** If you would add or edit specs, print the Preview (**Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

**Before you act:** Confirm e2e exists in **this** repo (`package.json` + e2e folder). If it does not, stop and say so with evidence - do not invent Playwright/Cypress. If it does, generate only for in-scope user journeys (not extra specs). If a spec **fails against existing app code**, keep the failure in the report - do not change production or skip the spec to go green.

**Playwright repo:** read `playwright.config.ts` and the fixtures file, and follow [`docs/testing/playwright-standards.md`](../../docs/testing/playwright-standards.md) - `await` every `expect`, web-first assertions, assert the outcome, `--retries=0 --repeat-each=3` on the new spec, and 0 tests run = fail.

## Scope

<!-- AC / flow -->
