# Pack: `python-pytest`

For **Python** repos — detected via `databricks.yml` / `databricks.yaml` (Databricks Asset Bundle),
`requirements.txt`, `setup.py`, or `pyproject.toml`. No `package.json`, `pom.xml`, or Gradle build.

## Selected when

`detectBuildSystem()` returns `python` — i.e. none of Maven/Gradle/Node win, and the repo has one of the
Python manifests above. A Python repo with a stray `Makefile` + `Dockerfile` still lands here instead of
`static-make-docker`.

## Overrides `shared`

| File | Why |
|------|-----|
| `AGENTS.md` | pytest-only test profile; pip install; Databricks bundle commands when `databricks.yml` is present; no Node/JVM tooling |
| `.cursor/commands/generate-unit-tests.md` | pytest, mock Spark/boto3/db collaborators — not hooks/utils or JVM classes |
| `.cursor/commands/generate-integration-tests.md` | N/A unless a `tests/integration` folder exists — real dependency, never mocked |
| `.cursor/commands/generate-e2e-tests.md` | Hard N/A — ETL/Databricks job repo has no UI journey |
| `.cursor/commands/verify-ui.md` | Hard N/A — no UI layer |
| `.cursor/commands/quality-gate.md` | pytest + lint + Databricks bundle validate; no `yarn`/`npm audit`/Maven/Gradle |
| `docs/testing/python.md` | pytest + Databricks Asset Bundle notes, replacing the Vitest guide |

Claude mirrors and Copilot prompts accompany each command.

## Drops from `shared`

`pack-exclude.txt` removes `docs/testing/vitest.md` — shipping a Vitest guide into a Python repo repeats
the invented-tooling problem `docs/command-rules.md` forbids.

## Known limits

- Lint tool detection looks for `ruff.toml`/`.ruff.toml`/`[tool.ruff]`, `.flake8`/`[flake8]`,
  `[tool.black]`, or `.pylintrc` only — a lint step declared only in CI config is missed; the profile
  raises a `confirm` item when no lint tool is found.
- Python version is read from a Jenkins `pythonPipeline` block (`pythonVersion: '3.x'`) — repos without
  that exact pattern get `[CONFIRM]`.
- Integration-test detection only checks for a `tests/integration` folder — a repo that mixes integration
  tests into `tests/` without a dedicated folder is reported as `none`.
- `databricks.yml` presence alone does not confirm which jobs this repo's tests cover — job/notebook
  mapping still needs manual confirmation in `AGENTS.md`.
