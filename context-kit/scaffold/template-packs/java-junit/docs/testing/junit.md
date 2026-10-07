# JUnit notes — {{REPO_NAME}}

Detected from `{{MANIFEST_FILE}}`. Re-read the manifest before relying on any row: dependencies change.

| Item | Detected |
|------|----------|
| Build tool | **{{BUILD_SYSTEM}}** |
| Language | {{LANGUAGE_LABEL}} |
| Unit runner | **{{UNIT_TEST_RUNNER}}** |
| Integration support | **{{INTEGRATION_TEST_RUNNER}}** |
| Unit command | `{{UNIT_TEST_CMD}}` |
| Integration command | `{{INTEGRATION_TEST_CMD}}` |
| Build command | `{{BUILD_CMD}}` |
| Static analysis | `{{LINT_CMD}}` |

## Layout

- Production code: `src/main/java/**`
- Tests: `src/test/java/**`
- [CONFIRM] naming convention — many repos split unit (`*Test`) from integration (`*IT`), which changes
  which command actually runs them. Confirm before claiming a layer passed.

## Unit tests

Scope is one class or method: business logic, services, validators, mappers. Mock collaborators. No
database, no HTTP, no Spring context — if you need to boot a context, it is an integration test.

Coverage target is ≥80% as a team goal. Report the number the run prints. If the build has no coverage
plugin (JaCoCo for Maven/Gradle), say so instead of guessing a figure.

## Integration tests

Scope is repository ↔ database: CRUD, queries, transactions, entity mapping, constraints.

- Prefer **Testcontainers** with the same engine as production.
- Do **not** mock the repository layer, and do not substitute H2/HSQLDB to make a test pass.
- Testcontainers requires **Docker**. Without it the tests do not run — report them **skipped**, never
  as passing. This is the single most common false "green" in a JVM repo.

## E2E

**N/A here.** No browser runner belongs in this repo. End-to-end coverage lives in the SPA or host
application that renders the journey. API-level tests against a running context are integration tests —
call them that.

## What not to do

- Do not add a `package.json`, Vitest, or Jest to this repo.
- Do not invent a Maven goal or Gradle task that is not declared.
- Do not weaken an assertion or add `@Disabled` to make the suite green; keep the failure in the report.
- Do not duplicate SPA or BFF tests here.
