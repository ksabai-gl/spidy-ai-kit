---
mode: 'agent'
description: 'Python integration tests: a real dependency (database, Databricks job, external API). Do not mock the dependency or run deploy without approval.'
---

# Generate integration tests - {{REPO_NAME}}

**Integration tests only** - against a real dependency (database, live Databricks job run, external API).
**Not** unit. **Not** e2e.

| This command | Not this command |
|--------------|------------------|
| `/generate-integration-tests` | `/generate-unit-tests` (transforms / utils, mocked) |
| **{{INTEGRATION_TEST_RUNNER}}** | `/generate-e2e-tests` (**N/A here** - no UI) |

Run: `{{INTEGRATION_TEST_CMD}}`

**HARD GATE:** Print the Preview (which test files / assertions **Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md). Re-read `AGENTS.md`. Read
`{{MANIFEST_FILE}}` and confirm what is declared. Detected integration support: **{{INTEGRATION_TEST_RUNNER}}**.
If that is `none`, say so, cite the manifest, and **stop** - do not add a live Databricks cluster run or a
database connection on your own.

## Rules

- Prefer a real (test/sandbox) dependency over mocking it entirely.
- **Never** run `databricks bundle deploy` or trigger a real job run without explicit approval.
- Cover the behaviour the ticket changed: data writes, schema contracts, connectivity checks.
- Do not duplicate what unit tests already assert, and do not test UI behaviour here.
- If a test fails against existing production code, **keep the failure** in the report.

End with [docs/testing/quality-report.md](../../docs/testing/quality-report.md).

## Scope

<!-- job / connector / data contract -->
