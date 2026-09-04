---
mode: 'agent'
description: 'JVM unit tests: one class/method, collaborators mocked. Read the build manifest first. Do not invent Mockito or Node tooling.'
---

# Generate unit tests — {{REPO_NAME}}

Follow [`.cursor/commands/generate-unit-tests.md`](../../.cursor/commands/generate-unit-tests.md).

**Analyze first:** `{{MANIFEST_FILE}}` for declared test dependencies, then `src/test/java/**`. Unit = business
logic, services, validators, mappers with collaborators mocked — no database, no HTTP, no Spring context.
Run `{{UNIT_TEST_CMD}}`. Report the coverage the run prints; do not invent a number. Keep failures in the
report. There is no `package.json` here — never suggest Vitest or Jest. **HARD GATE:** propose → **stop** →
write after **yes / apply / go**.
