---
mode: 'agent'
description: 'E2E is N/A in a JVM backend repo. Cite evidence, then point to the SPA that owns the journey. Never add a browser runner here.'
---
# Generate e2e tests - {{REPO_NAME}}

**N/A in this repo.** This is a **{{REPO_TYPE}}** with no UI, so there is no user journey to drive here.

**Do not:**

- add Playwright, Cypress, Selenium, or any browser runner to this repo
- add a `package.json` to host a browser runner
- rename an integration test an "e2e" test to fill the layer

E2E belongs to the **SPA / host application** that renders the journey. If the ticket needs end-to-end
coverage, say which repo owns it and stop - if that repo is open in the workspace, use
[`/cross-repo-ticket`](cross-repo-ticket.prompt.md); if it is not, ask for the folder to be added.

**Before you answer N/A:** cite evidence - `{{MANIFEST_FILE}}` has no browser-automation dependency, and
there is no e2e module. Do not answer N/A without checking.

This repo typically uses:

- `/generate-unit-tests` - services / validators / mappers (`{{UNIT_TEST_CMD}}`)
- `/generate-integration-tests` - repository ↔ real database (`{{INTEGRATION_TEST_CMD}}`)

The closest thing to end-to-end here is an **API-level test** against a running application context. That
is still `/generate-integration-tests` - say so plainly rather than inventing an e2e layer.
