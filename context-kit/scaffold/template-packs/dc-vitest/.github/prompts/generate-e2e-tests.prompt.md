---
mode: 'agent'
description: 'Check this repo for an e2e runner first. Do not invent Playwright. Direct to host SPA only after evidence.'
---

# Generate e2e tests - {{REPO_NAME}}

**HARD GATE:** If you would add or edit specs, print the Preview (**Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

**Before you act:** Read `package.json` (deps + scripts) and look for `test/`, `e2e/`, `playwright.config.*`, `cypress.config.*`.

- **If Playwright / Cypress / Selenium is present** - generate e2e for this ticket only. Do not add extra unrelated specs.
- If none are present - do **not** invent an e2e stack. Cite what you checked. Tell the user e2e belongs in the **host SPA** (or the repo that has the runner). Do **not** say N/A without that evidence.
- If a spec **fails against existing app code**, keep the failure in the report - do not change production or skip the spec to go green.

Do **not** create `test/`, Playwright configs, or fake automation in a library that has no e2e runner.

This library typically uses:

- `/generate-unit-tests` - hooks / utils (only if unit code changed)
- `/generate-integration-tests` - component + MSW (only if UI/provider changed)
