# Generate unit tests — {{REPO_NAME}}

**Follow** [`.cursor/commands/generate-unit-tests.md`](../../.cursor/commands/generate-unit-tests.md).

**HARD GATE:** propose the test files → **stop** → write after **yes / apply / go**.

**Before you act:** Read `{{MANIFEST_FILE}}` to confirm the declared test dependencies. Unit = one class /
method with collaborators mocked; no database, no HTTP, no Spring context. Run `{{UNIT_TEST_CMD}}`.
Keep failures in the report — do not patch `src/main/java` to go green. No Vitest or Jest here.
