---
mode: 'agent'
description: 'E2E is N/A in a Python backend/ETL repo. Cite evidence, then point to the SPA/host app that owns the journey. Never add a browser runner here.'
---
# Generate e2e tests - {{REPO_NAME}}

**N/A in this repo.** This is a **{{REPO_TYPE}}** with no UI, so there is no user journey to drive here.

**Do not:**

- add Playwright, Cypress, Selenium, or any browser runner to this repo
- add a `package.json` to host a browser runner
- rename an integration test an "e2e" test to fill the layer

E2E belongs to the **SPA / host application** that consumes this job's output, if any. If the ticket needs
end-to-end coverage, say which repo owns it and stop - if that repo is open in the workspace, use
[`/cross-repo-ticket`](cross-repo-ticket.prompt.md); if it is not, ask for the folder to be added.

**Before you answer N/A:** cite evidence - `{{MANIFEST_FILE}}` has no browser-automation dependency, and
there is no e2e module.

This repo typically uses:

- `/generate-unit-tests` - transforms / utils, mocked (`{{UNIT_TEST_CMD}}`)
- `/generate-integration-tests` - real dependency / Databricks job run (`{{INTEGRATION_TEST_CMD}}`)
