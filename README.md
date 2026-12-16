# generic AI kit

One global install of slash commands, agents, rules and the code-review kit for **generic test automation** (Playwright + TypeScript, UI and API), for Claude Code, Cursor and (per repo) Copilot. Nothing is copied into your test repos.

## Install

```powershell
git clone <this repo> ; cd ai-kit-generic
node install.mjs --dry-run     # preview
node install.mjs               # install, then restart Claude Code / reload Cursor
```

Writes to `~/.ai-kit` (scripts, rules, docs, code-review kit), `~/.claude/{commands,agents}` and `~/.cursor/{commands,agents}`. A same-named file you wrote yourself is skipped unless you pass `--force`.

| Task                                                      | Command                                                                                                                                                                                                                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Update                                                    | `git pull` then `node install.mjs --update`                                                                                                                                                                                                                        |
| Remove (kit files and the guardrail hook)                 | `node install.mjs --uninstall`                                                                                                                                                                                                                                     |
| Guardrails (on by default, Claude Code)                   | blocks protected-branch pushes, skipped hooks, secrets, production hosts, review-agent edits; see [docs/guardrails.md](docs/guardrails.md). `--no-guardrails` leaves them out; `--guardrails-cursor` adds the Cursor hook                                          |
| Token optimizer (on by default, Claude Code)              | measures tokens per command (`node ~/.ai-kit/hooks/token-meter.mjs --report`), blocks wasteful whole-file and whole-diff reads, and gives reviews a compact brief; see [docs/token-optimizer.md](docs/token-optimizer.md). `--no-token-meter` leaves the meter out |
| Review evals (before a kit release)                       | `node scripts/run-evals.mjs --case <id> --run-dir <run folder>`; see [evals/README.md](evals/README.md)                                                                                                                                                            |
| One tool only                                             | `--tool claude` or `--tool cursor`                                                                                                                                                                                                                                 |
| Copilot in one repo                                       | `--copilot <repo>`                                                                                                                                                                                                                                                 |
| Token-usage hooks (printed, never applied)                | `--with-hooks`                                                                                                                                                                                                                                                     |
| Pre-push review hook / CI workflow                        | `--with-hook <repo>` Â· `--with-ci <repo>` (`--unhook <repo>` removes)                                                                                                                                                                                              |
| Check this machine and repo                               | `/doctor`, `npm run doctor` or `node ~/.ai-kit/scripts/run-doctor.mjs`                                                                                                                                                                                             |
| Dashboard (reviews, trends, tests, health in the browser) | `/dashboard`, `npm run dashboard` or (Windows) double-click `~/.ai-kit/dashboard/dashboard.bat`; see [docs/dashboard.md](docs/dashboard.md)                                                                                                                       |
| Run a module from the dashboard, recorded                 | Dashboard â†’ Run history â†’ **Run module** (needs `runCommand` in the repo's run-history config); see [docs/dashboard.md](docs/dashboard.md#run-history-qa--testing)                                                                                                |
| Clean up leftover test data with the repo's sweepers      | Dashboard â†’ Run history â†’ **Clean up** (needs `cleanCommand` in the repo's run-history config); see [docs/dashboard.md](docs/dashboard.md#run-history-qa--testing)                                                                                                |
| Keep each recorded run's Playwright report                | Dashboard â†’ Run history â†’ **Reports**; see [docs/dashboard.md](docs/dashboard.md#run-history-qa--testing)                                                                                                                                                         |
| HTML-only copy of a Playwright report                     | `node ~/.ai-kit/scripts/strip-html-report.mjs playwright-report <copy folder>`; see [docs/dashboard.md](docs/dashboard.md#run-history-qa--testing)                                                                                                                |
| Record Playwright runs for Run history                    | From the repo's root: `node ~/.ai-kit/recorder/record.mjs --setup` once, then `node ~/.ai-kit/recorder/record.mjs tests/<module>`; see [recorder/README.md](recorder/README.md)                                                                                    |
| Run history for any test framework (JUnit XML)            | `node ~/.ai-kit/scripts/junit-to-run-history.mjs reports/junit.xml --module <id>`; see [docs/dashboard.md](docs/dashboard.md#run-history-qa--testing)                                                                                                             |

## Commands

| Command                                                                                              | Purpose                                                 |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `/qa triage` Â· `fix` Â· `rerun`                                                                       | Failed run â†’ grouped failures â†’ test-side fix â†’ confirm |
| `/qa <KEY> [ui Â· api Â· regression Â· all]`                                                            | New tests from a ticket, cases or a recording           |
| `/qa impact` Â· `history` Â· `locators` Â· `coverage` Â· `preflight` Â· `defects`                         | Read-only scripts                                       |
| `/generate-ui-tests` Â· `/generate-api-tests` Â· `/generate-regression`                                | Write tests (API includes the new-endpoint scaffold)    |
| `/check`                                                                                             | Lint, typecheck, rule scan, review scan (script)        |
| `/verify-code`                                                                                       | Self-review before push                                 |
| `/pr-code-review <url>` Â· `/re-review` Â· `/review-report` Â· `/address-review` Â· `/verify-functional` | Code-review kit; PDF reports                            |
| `/ship`                                                                                              | Commit â†’ push â†’ GitHub PR. Never merges                 |
| `/setup` Â· `/help`                                                                                   | Connect Jira / GitHub, command list                     |
| `/dashboard`                                                                                         | Open the kit dashboard in the browser                   |

## Which rules apply

The nearest repo `AGENTS.md` wins. Otherwise the kit detects the repo: UI (`pages/` + `playwright.config.*`) gets `rules/generic-core.md` + `generic-ui.md`; API (`src/modules/` + `src/schemas/`) gets core + `generic-api.md`; anything else gets core + `rules/generic.md`. See [rules/README.md](./rules/README.md).

### Using the kit for another project

generic is the default and needs no setup. For another project, copy `templates/project.example.json` to `~/.ai-kit/project.json`, set its name, rule files (put them in `rules/`), repo prefixes and hosts, and run `/doctor` to check the **Project** row. Production hosts in this file are added to the guardrails, never replacing the generic ones.

## Hybrid model

Scripts do everything deterministic; the model designs, writes and judges. See [docs/hybrid-model.md](./docs/hybrid-model.md).

## Layout

| Path                   | Purpose                                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `commands/`, `agents/` | Sources rendered to Claude and Cursor                                                           |
| `rules/`               | generic core, UI, API, generic                                                                 |
| `scripts/`, `hooks/`   | Deterministic steps (`run-*.mjs`), validator, doctor                                            |
| `code-review/`         | Review kit (scan, lenses, overlays, PDF)                                                        |
| `dashboard/`           | Local web dashboard (`server.mjs` + `public/`)                                                  |
| `docs/`                | [QUICKSTART](./docs/QUICKSTART.md), [QA pilot](./docs/QA-PILOT.md), command rules, integrations |
| `tests/`               | `npm test` (validator, kit tests, code-review tests)                                            |

[CONTRIBUTING.md](./CONTRIBUTING.md) Â· [CHANGELOG.md](./CHANGELOG.md)

