# pytest notes — {{REPO_NAME}}

Detected from `{{MANIFEST_FILE}}`. Re-read the manifest before relying on any row: dependencies change.

| Item | Detected |
|------|----------|
| Language | {{LANGUAGE_LABEL}} |
| Unit runner | **{{UNIT_TEST_RUNNER}}** |
| Integration support | **{{INTEGRATION_TEST_RUNNER}}** |
| Databricks Asset Bundle | {{DATABRICKS_BUNDLE}} |
| Install command | `{{INSTALL_CMD}}` |
| Unit command | `{{UNIT_TEST_CMD}}` |
| Lint command | `{{LINT_CMD}}` |
| Bundle validate | `{{BUILD_CMD}}` |
| Bundle deploy | `{{DEPLOY_CMD}}` |

## Layout

- Source: `src/**` (Databricks notebooks under `src/notebooks/**`, shared logic under `src/utils/**`,
  `src/config/**`, `src/schemas/**` — [CONFIRM] against this repo's actual layout).
- Tests: `tests/**`, named `test_*.py`.

## Unit tests

Scope is one function or module: transforms, utils, db helpers, schema validation. Mock the Spark session,
`boto3` clients, and database connections with `pytest_mock` / `databricks_test` if declared in
`{{MANIFEST_FILE}}`. Coverage is reported via `pytest-cov` when configured (`pytest.ini` `--cov`) — report
the number the run prints, do not invent one.

## Integration tests

N/A unless this repo declares a `tests/integration` (or similar) folder — do not spin up a live Databricks
cluster run or an external database connection on your own.

## Databricks Asset Bundle

`databricks.yml` defines jobs, clusters, and libraries for this bundle. `databricks bundle validate` checks
that the bundle config compiles; it does **not** run the notebook code. Deploying
(`databricks bundle deploy`) requires Databricks CLI auth and can create/alter cloud resources — do not run
it without explicit human approval.

## E2E

**N/A here.** No browser runner belongs in this repo — it has no UI layer. If a downstream dashboard/SPA
consumes this job's output, end-to-end coverage for that journey lives in that repo instead.

## What not to do

- Do not add a `package.json`, Vitest, Jest, `pom.xml`, or Gradle build to this repo.
- Do not invent a `tox`/`nox` task or pip extra that is not declared in `{{MANIFEST_FILE}}`.
- Do not run `databricks bundle deploy` or trigger a real job run without explicit approval.
- Do not weaken an assertion or skip a test to make the suite green; keep the failure in the report.
