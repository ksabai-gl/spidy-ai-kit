---
mode: 'agent'
description: 'E2E is N/A in a JVM backend repo. Cite evidence, then point to the SPA that owns the journey. Never add a browser runner here.'
---

# Generate e2e tests — {{REPO_NAME}}

Follow [`.cursor/commands/generate-e2e-tests.md`](../../.cursor/commands/generate-e2e-tests.md).

**N/A in this repo** — a **{{REPO_TYPE}}** renders no UI. Do not add Playwright, Cypress, Selenium, or a
`package.json` to host one, and do not relabel an integration test as e2e.

**Analyze first:** cite `{{MANIFEST_FILE}}` as evidence there is no browser-automation dependency. Then name
the SPA / host app that owns the journey and **stop**. For API-level coverage use
`/generate-integration-tests` instead.
