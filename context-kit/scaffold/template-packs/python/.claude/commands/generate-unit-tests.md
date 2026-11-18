---
description: Generate unit tests
---

# Generate unit tests — {{REPO_NAME}}

Run `{{UNIT_TEST_CMD}}`. Do not add Jest, Vitest, or `package.json`.

Preview the test files → stop → write only after yes. Do not change production code to make a test pass.

Tests for files in `git diff --name-only {{PR_BASE}}...HEAD` only. Read at most 5 production files.
