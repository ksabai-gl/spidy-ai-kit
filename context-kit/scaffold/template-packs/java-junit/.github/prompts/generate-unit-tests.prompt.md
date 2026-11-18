---
mode: 'agent'
description: 'JVM unit tests: one class/method, collaborators mocked. Read the build manifest first. Do not invent Mockito or Node tooling.'
---

# Generate unit tests - {{REPO_NAME}}

**Unit tests only** - one class / method at a time: business logic, services, validators, mappers.
**Not** integration. **Not** e2e.

| This command | Not this command |
|--------------|------------------|
| `/generate-unit-tests` | `/generate-integration-tests` (repository Γåö real database) |
| **{{UNIT_TEST_RUNNER}}**, collaborators mocked | `/generate-e2e-tests` (**N/A here** - belongs to the SPA) |

Run: `{{UNIT_TEST_CMD}}`. Tests live under `src/test/java/**`.

**HARD GATE:** Print the Preview (which test files / assertions **Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. Read `AGENTS.md` once per chat; re-read only after `/update-context`. Read
`{{MANIFEST_FILE}}` to confirm the test dependencies that are actually declared - do not assume Mockito,
AssertJ, or Hamcrest is available.

## Rules

- Mock collaborators; **no** database, no HTTP, no Spring context in a unit test.
- Do not start an application context just to test a mapper or validator.
- One behaviour per test. Name the expected outcome, not the method.
- Coverage: report the number the run prints (ΓëÑ80% team target). Do not invent a number.
- If a new test fails against existing production code, **keep the failure** in the report - do not patch
  `src/main/java` to go green, weaken the assertion, or `@Disabled` the test.

Do **not** write Vitest, Jest, or any Node test here - this repo has no `package.json`.

End with [docs/testing/quality-report.md](../../docs/testing/quality-report.md).

## Scope

<!-- class / method / behaviour -->
