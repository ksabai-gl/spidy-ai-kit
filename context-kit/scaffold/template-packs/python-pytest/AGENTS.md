# AGENTS.md — {{REPO_NAME}}

> Scaffolded by **ai-kit**. Fill [CONFIRM] items. Reference: **{{REFERENCE_REPO}}** (similar repo in your org — not hardcoded).

## Project overview

**{{REPO_TYPE}}** — {{LANGUAGE_LABEL}}. [CONFIRM what this job/service owns].

## Build tool

Use **pip** only. Manifest: `{{MANIFEST_FILE}}`. There is **no** `package.json`, `pom.xml`, or
`build.gradle` here — do not suggest `yarn`, `npm`, Maven, or Gradle tooling.

## Commands

| Task | Command |
|------|---------|
| Install deps | `{{INSTALL_CMD}}` |
| Unit tests | `{{UNIT_TEST_CMD}}` |
| Lint / static analysis | `{{LINT_CMD}}` |
| Bundle validate (Databricks) | `{{BUILD_CMD}}` |
| Bundle deploy (Databricks) | `{{DEPLOY_CMD}}` |

Databricks Asset Bundle detected: **{{DATABRICKS_BUNDLE}}**. Bundle rows are **N/A** if this repo has no
`databricks.yml`.

Full: [docs/commands.md](docs/commands.md)

## Code structure

| Path | Role |
|------|------|
{{STRUCTURE_TABLE_ROWS}}

Confirm each row above before relying on it.

## Non-negotiable conventions

- **Tests:** {{TEST_IMPORT}}. Unit tests under `tests/**`. [CONFIRM naming: `test_*.py`]
- **Databricks notebooks** under `src/notebooks/**` (or similar) are entry points, not libraries — keep
  logic in importable modules under `src/**` so pytest can exercise it without a cluster.
- **Never run `databricks bundle deploy`** (or trigger a live job run) without explicit human approval.
- **Lint / test:** must pass before done.
- **Commits:** Conventional commits.

## Test strategy (this repo)

| Layer | This repo | Path | Command |
|-------|-----------|------|---------|
{{TESTING_LAYERS_TABLE}}

**Unit** — business logic in `src/**` (transforms, utils, db helpers). Mock the Spark session, `boto3`
clients, and database connections ({{UNIT_TEST_RUNNER}} + `pytest_mock`/`databricks_test` if declared in
`{{MANIFEST_FILE}}`). Report the number the run prints; do not invent one.

**Integration** — **{{INTEGRATION_TEST_RUNNER}}**. N/A unless this repo has a `tests/integration` (or
similar) folder — do not add a live Databricks cluster run or a real database connection on your own.

**E2e** — **N/A here.** This is a backend ETL / Databricks job repo with no UI layer.

## AI commands — analyze first (Cursor, Claude, Copilot)

Full: [docs/command-rules.md](docs/command-rules.md)

1. A pasted repo path is where to search. From the headline and description, open only the matching source lines. Do not open `docs/` or other `.md` files unless the ticket names that file. Do not read a file end to end. Do not open it again while planning. After yes, `/generate-code` reads those lines once.
2. Do **not** invent files, tools, tests, or pip packages that are not here.
3. Do **not** say **N/A** until you searched and can cite a path or `{{MANIFEST_FILE}}`.
4. Do **not** suggest extra slash commands unless they apply to this repo **and** this ticket.
5. If nothing relevant: say what you checked + ask — do not hallucinate or create placeholders.
6. **Test commands do not change production code.** Keep failing tests in the report; developers own the product fix.
7. **Human approval before create / edit.** Slash command ≠ permission to change files. Propose in chat, **stop**, wait for **yes / apply / go**.
8. **Git / scaffold:** do not commit, push, or `--overwrite-agents` unless the user asked. **`/push-code`** analyzes files then pushes this feature branch (no unasked `.md`/kit; no merge of `{{PR_BASE}}`). **`/create-pr`** opens the Bitbucket PR (does not merge).
9. **Answer it yourself first; ask only when you really must.** Search this repo, Jira (incl. comments), then the linked page. Ask (**stop**) only when a wrong choice would hit behaviour / data / permissions / security — this includes any `databricks bundle deploy` or live job run.
10. **Crisp chat.** Tables and bullets only. Exact plan / preview / result.
11. **One next step.** A command that **finished** ends with `Next: /<command>` + why.

## Cross-repo note

This is a **backend/ETL** repo, so it is usually the **producer** in a multi-repo ticket: merge it
**before** any downstream service or dashboard that consumes its output. One Bitbucket PR per repo, same
Jira key on each. See [`/cross-repo-ticket`](.cursor/commands/cross-repo-ticket.md).

## Skills (auto-loaded capabilities, generated alongside this context)

Detected for this stack: {{SKILLS_SUGGESTED}}

{{SKILLS_TABLE}}

## Slash commands

| Command | Purpose |
|---------|---------|
| `/analyze-ticket` | Two turns: Jira + this repo + **Repos** table; confirm; then Scope + plan after yes |
| `/analyze-repo` | No Jira. Stack / find module / deps / compare **open** folders. Path-only → ask intent first |
| `/cross-repo-ticket` | Same two turns; 2+ repos: one plan per repo, N PRs (producers first) |
| `/update-context` | Lasting repo rules |
| `/generate-code` | Implement |
| `/generate-unit-tests` | Unit — transforms / utils / db helpers, Spark/boto3/db mocked |
| `/generate-integration-tests` | **N/A unless** `tests/integration` exists — real dependency, never mocked |
| `/generate-e2e-tests` | **N/A here** — no UI layer in this backend/ETL repo |
| `/verify-ui` | **N/A here** — no UI layer in this backend/ETL repo |
| `/quality-gate` | Live `{{MANIFEST_FILE}}` commands; report; **stop** if fail |
| `/code-review` | Review ticket files vs base (not lint/test) |
| `/final-report` | Final ticket report after `/code-review` |
| `/commit` | Draft + create a Conventional Commit (ticket key from branch name) |
| `/push-code` | Analyze files, then push this feature branch |
| `/create-pr` | Open Bitbucket PR: feature branch → **{{PR_BASE}}** (does **not** merge) |
| `/address-review` | Reviewer comments → **analyze first, stop**; fix only after approval |

Same commands in **Cursor** (`.cursor/commands/`), **Claude** (`.claude/commands/`), **Copilot** (`.github/prompts/`).

- **AI guide:** [docs/ai-assisted-development.md](docs/ai-assisted-development.md)
- **Commands (do / don’t):** [docs/commands.md](docs/commands.md)
- **Testing / QA:** [docs/testing.md](docs/testing.md)
- **pytest / Databricks notes:** [docs/testing/python.md](docs/testing/python.md)
- **Validation gate:** [docs/testing/validation-gate.md](docs/testing/validation-gate.md)
- **Context authoring standards:** [docs/context-authoring-standards.md](docs/context-authoring-standards.md)
