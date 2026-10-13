---
mode: 'agent'
description: 'Python unit tests: one function/module, Spark/boto3/db collaborators mocked. Read the manifest first. Do not invent Node/JVM tooling.'
---

# Generate unit tests - {{REPO_NAME}}

**Unit tests only** - one function / module at a time: transforms, utils, db helpers, schema validation.
**Not** integration. **Not** e2e.

| This command | Not this command |
|--------------|------------------|
| `/generate-unit-tests` | `/generate-integration-tests` (real dependency / live Databricks job) |
| **{{UNIT_TEST_RUNNER}}**, Spark/boto3/db mocked | `/generate-e2e-tests` (**N/A here** - no UI) |

Run: `{{UNIT_TEST_CMD}}`. Tests live under `tests/**`, named `test_*.py`.

**HARD GATE:** Print the Preview (which test files / assertions **Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md). Re-read `AGENTS.md`. Read
`{{MANIFEST_FILE}}` to confirm the test dependencies actually declared - do not assume `pytest_mock` or
`databricks_test` is available unless it is in `requirements.txt` or `setup.py` `extras_require`.

## Rules

- Mock the Spark session, `boto3` clients, and database connections; no live cluster, no real network calls.
- One behaviour per test. Name the expected outcome, not the function.
- Coverage: report the number `pytest-cov` prints (per `{{MANIFEST_FILE}}` / `pytest.ini`); do not invent one.
- If a new test fails against existing production code, **keep the failure** in the report - do not patch
  `src/**` to go green or skip the test.

Do **not** write Vitest, Jest, JUnit, or any Node/JVM test here - this repo has no `package.json`, `pom.xml`,
or Gradle build.

End with [docs/testing/quality-report.md](../../docs/testing/quality-report.md).

## Scope

<!-- function / module / behaviour -->
