# Klearcom AI kit

One global install of slash commands, agents, rules and the code-review kit for **Klearcom test automation** (Playwright + TypeScript, UI and API), for Claude Code, Cursor and (per repo) Copilot. Nothing is copied into your test repos.

## Install

```powershell
git clone <this repo> ; cd ai-kit-Klearcom
node install.mjs --dry-run     # preview
node install.mjs               # install, then restart Claude Code / reload Cursor
```

Writes to `~/.ai-kit` (scripts, rules, docs, code-review kit), `~/.claude/{commands,agents}` and `~/.cursor/{commands,agents}`. A same-named file you wrote yourself is skipped unless you pass `--force`.

| Task | Command |
|---|---|
| Update | `git pull` then `node install.mjs --update` |
| Remove (kit files only) | `node install.mjs --uninstall` |
| One tool only | `--tool claude` or `--tool cursor` |
| Copilot in one repo | `--copilot <repo>` |
| Token-usage hooks (printed, never applied) | `--with-hooks` |
| Pre-push review hook / CI workflow | `--with-hook <repo>` · `--with-ci <repo>` (`--unhook <repo>` removes) |
| Check this machine and repo | `/doctor` or `node ~/.ai-kit/scripts/run-doctor.mjs` |

## Commands

| Command | Purpose |
|---|---|
| `/qa triage` · `fix` · `rerun` | Failed run → grouped failures → test-side fix → confirm |
| `/qa <KEY> [ui · api · regression · all]` | New tests from a ticket, cases or a recording |
| `/qa impact` · `history` · `locators` · `coverage` · `preflight` · `defects` | Read-only scripts |
| `/generate-ui-tests` · `/generate-api-tests` · `/generate-regression` | Write tests (API includes the new-endpoint scaffold) |
| `/check` | Lint, typecheck, rule scan, review scan (script) |
| `/verify-code` | Self-review before push |
| `/pr-code-review <url>` · `/re-review` · `/review-report` · `/address-review` · `/verify-functional` | Code-review kit; PDF reports |
| `/ship` | Commit → push → GitHub PR. Never merges |
| `/setup` · `/help` | Connect Jira / GitHub, command list |

## Which rules apply

The nearest repo `AGENTS.md` wins. Otherwise the kit detects the repo: UI (`pages/` + `playwright.config.*`) gets `rules/klearcom-core.md` + `klearcom-ui.md`; API (`src/modules/` + `src/schemas/`) gets core + `klearcom-api.md`; anything else gets core + `rules/generic.md`. See [rules/README.md](./rules/README.md).

## Hybrid model

Scripts do everything deterministic; the model designs, writes and judges. See [docs/hybrid-model.md](./docs/hybrid-model.md).

## Layout

| Path | Purpose |
|---|---|
| `commands/`, `agents/` | Sources rendered to Claude and Cursor |
| `rules/` | Klearcom core, UI, API, generic |
| `scripts/`, `hooks/` | Deterministic steps (`run-*.mjs`), validator, doctor |
| `code-review/` | Review kit (scan, lenses, overlays, PDF) |
| `docs/` | [QUICKSTART](./docs/QUICKSTART.md), [QA pilot](./docs/QA-PILOT.md), command rules, integrations |
| `tests/` | `npm test` (validator, kit tests, code-review tests) |

[CONTRIBUTING.md](./CONTRIBUTING.md) · [CHANGELOG.md](./CHANGELOG.md)
