---
mode: 'agent'
description: 'JVM integration tests: repository against a real database. Do not mock the repository layer or substitute an in-memory database.'
---

# Generate integration tests — {{REPO_NAME}}

Follow [`.cursor/commands/generate-integration-tests.md`](../../.cursor/commands/generate-integration-tests.md).

**Analyze first:** `{{MANIFEST_FILE}}` — detected integration support is **{{INTEGRATION_TEST_RUNNER}}**. If that
is `none`, cite the manifest and **stop**; do not add Testcontainers yourself. Cover CRUD, queries,
transactions, entity mapping, and constraints against the real engine. Run `{{INTEGRATION_TEST_CMD}}`.
Testcontainers needs Docker — no Docker means **skipped**, never passing. Do not test UI or BFF behaviour.
**HARD GATE:** propose → **stop** → write after **yes / apply / go**.
