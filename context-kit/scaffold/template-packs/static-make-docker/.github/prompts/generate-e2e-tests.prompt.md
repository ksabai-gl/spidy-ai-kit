---
mode: 'agent'
description: 'N/A for static Makefile+Docker repos - manual browser verify unless Playwright/Cypress exists.'
---

# Generate e2e tests - {{REPO_NAME}}

**N/A here** - no Playwright, Cypress, or Selenium in this repo.

**Before you act:** Search for `playwright.config.*`, `cypress.config.*`, or e2e folders.
If none exist, **stop** with evidence. Do **not** invent a browser runner.

For admin UI changes, use **manual browser verify** after `{{BUNDLE_CMD}}` and `{{DOCKER_UP_CMD}}`.
Full journey e2e belongs in the **host SPA** if one exists.
