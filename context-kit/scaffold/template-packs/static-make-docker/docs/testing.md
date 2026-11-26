# Testing — {{REPO_NAME}}

| Layer | Tool | Where | Run |
|-------|------|-------|-----|
{{TESTING_LAYERS_TABLE}}

This repo has **no automated test runner**. Quality checks are:

1. Rebuild the JS bundle after `scripts/common/` edits — `{{BUNDLE_CMD}}`
2. Docker image builds — `{{BUILD_CMD}}`
3. Manual browser verify after deploy — `{{DOCKER_UP_CMD}}`

**Validation gate (before PR):** [testing/validation-gate.md](./testing/validation-gate.md)  
**Quality report (after `/quality-gate` / `/final-report`):** [testing/quality-report.md](./testing/quality-report.md)

## Docs

- [testing/static-admin.md](./testing/static-admin.md) — bundle, Docker, manual verify

## Which command? (do not mix)

| Type | Means | Command |
|------|--------|---------|
| **Unit** | Automated unit tests | **N/A** — `/generate-unit-tests` stops with evidence |
| **Integration** | Component + API tests | **N/A** — `/generate-integration-tests` stops with evidence |
| **E2e / automation** | Browser user flow | **N/A** — manual verify or host-app e2e |

## AI commands

| Command | Use |
|---------|-----|
| `/generate-unit-tests` | **N/A here** |
| `/generate-integration-tests` | **N/A here** |
| `/generate-e2e-tests` | **N/A here** — manual browser verify |
| `/generate-ui-tests` | **N/A here** unless a Playwright suite folder already exists |
| `/generate-api-tests` | **N/A here** unless an API test runner already exists |
| `/generate-regression` | **N/A here** — shared Playwright repo only |

Reference repo: **{{REFERENCE_REPO}}**
