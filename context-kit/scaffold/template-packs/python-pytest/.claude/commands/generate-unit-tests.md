# Generate unit tests — {{REPO_NAME}}

**Follow** [`.cursor/commands/generate-unit-tests.md`](../../.cursor/commands/generate-unit-tests.md).

**HARD GATE:** propose the test files → **stop** → write after **yes / apply / go**.

**Before you act:** Read `{{MANIFEST_FILE}}` to confirm the declared test dependencies. Unit = one
function/module with Spark/boto3/db collaborators mocked; no live cluster, no real network calls. Run
`{{UNIT_TEST_CMD}}`. Keep failures in the report — do not patch `src/**` to go green. No Vitest, Jest, or
JUnit here.
