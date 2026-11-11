---
mode: 'agent'
description: 'JVM integration tests: repository against a real database. Do not mock the repository layer or substitute an in-memory database.'
---

# Generate integration tests - {{REPO_NAME}}

**Integration tests only** - repository Γåö **real database**: CRUD, queries, transactions, entity mapping,
constraints. **Not** unit. **Not** e2e.

| This command | Not this command |
|--------------|------------------|
| `/generate-integration-tests` | `/generate-unit-tests` (services / validators / mappers, mocked) |
| Real database engine, **{{INTEGRATION_TEST_RUNNER}}** | `/generate-e2e-tests` (**N/A here** - belongs to the SPA) |

Run: `{{INTEGRATION_TEST_CMD}}`

**HARD GATE:** Print the Preview (which test files / assertions **Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. Read `AGENTS.md` once per chat; re-read only after `/update-context`. Read
`{{MANIFEST_FILE}}` and confirm what is declared. Detected integration support: **{{INTEGRATION_TEST_RUNNER}}**.
If that is `none`, say so, cite the manifest, and **stop** - do not add Testcontainers or an in-memory
database on your own.

## Rules

- **Do not mock the repository layer.** Prefer **Testcontainers** with the same engine as production.
- Do not swap in H2/HSQLDB to make a test pass unless the repo already does that deliberately.
- **Docker is required** for Testcontainers. No Docker = report **skipped**, never "passing".
- Cover the behaviour the ticket changed: constraints, cascades, transaction boundaries, mapping edges.
- Do not duplicate what unit tests already assert, and do not test UI or BFF behaviour here.
- If a test fails against existing production code, **keep the failure** in the report.

End with [docs/testing/quality-report.md](../../docs/testing/quality-report.md).

## Scope

<!-- repository / entity / query / transaction -->
