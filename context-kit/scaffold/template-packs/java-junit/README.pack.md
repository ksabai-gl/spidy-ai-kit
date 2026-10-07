# Pack: `java-junit`

For **JVM** repos — Maven (`pom.xml`) or Gradle (`build.gradle` / `settings.gradle` / `gradlew`).
One pack serves both build tools; every difference arrives through template vars
(`MANIFEST_FILE`, `UNIT_TEST_CMD`, `INTEGRATION_TEST_CMD`, `BUILD_CMD`, `LINT_CMD`).

## Selected when

`detectBuildSystem()` returns `maven` or `gradle`. A JVM build wins over a stray
`package.json`, so a Java repo shipping an npm helper still lands here.

## Overrides `shared`

| File | Why |
|------|-----|
| `AGENTS.md` | Microservice test profile; no Node tooling; producer-first cross-repo note |
| `.cursor/commands/generate-unit-tests.md` | Services / validators / mappers, collaborators mocked — not hooks/utils |
| `.cursor/commands/generate-integration-tests.md` | Repository ↔ real database, not component + MSW |
| `.cursor/commands/generate-e2e-tests.md` | Hard N/A — never add a browser runner to a backend repo |
| `.cursor/commands/quality-gate.md` | Maven/Gradle goals; separate unit and integration rows; no `yarn`/`npm audit` |
| `docs/testing/junit.md` | JUnit + Testcontainers notes, replacing the Vitest guide |

Claude mirrors and Copilot prompts accompany each command.

## Drops from `shared`

`pack-exclude.txt` removes `docs/testing/vitest.md` — shipping a Vitest guide into a
Maven repo is exactly the invented-tooling problem `docs/command-rules.md` forbids.

## Known limits

- Gradle integration-test **task name is a guess** — the profile raises a `confirm` item.
- A monolith (`jvm-monolith`) gets no peer reference repo; its module map must be written
  by hand. The `confirm` list says so rather than inventing structure.
- Detection is regex-based, so a version catalog or convention plugin can hide dependencies.
  Always verify `unitTest` / `integrationTest` against the real build before trusting them.
