# Generate integration tests — {{REPO_NAME}}

**Follow** [`.cursor/commands/generate-integration-tests.md`](../../.cursor/commands/generate-integration-tests.md).

**N/A unless this repo has `tests/integration`** — confirm before writing. Against a real dependency
(database, live Databricks job run, external API); never mock the dependency. Run
`{{INTEGRATION_TEST_CMD}}`. Never run `databricks bundle deploy` or trigger a real job run without explicit
approval.
