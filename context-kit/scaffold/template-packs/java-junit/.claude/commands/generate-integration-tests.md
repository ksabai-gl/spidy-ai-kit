# Generate integration tests — {{REPO_NAME}}

**Follow** [`.cursor/commands/generate-integration-tests.md`](../../.cursor/commands/generate-integration-tests.md).

**HARD GATE:** propose the test files → **stop** → write after **yes / apply / go**.

**Before you act:** Read `{{MANIFEST_FILE}}`. Integration = repository ↔ **real database**; do not mock the
repository layer and do not swap in an in-memory database. Detected support: **{{INTEGRATION_TEST_RUNNER}}** —
if `none`, cite the manifest and **stop**. Run `{{INTEGRATION_TEST_CMD}}`. No Docker = report **skipped**,
never passing.
