# Changelog

## 3.0.0

- **Global install.** `node install.mjs` copies the kit to `~/.ai-kit` and renders commands and agents into `~/.claude` and `~/.cursor`. Nothing is scaffolded into test repos. Manifest-based `--update` and `--uninstall`; a same-named user file is skipped unless `--force`.
- **Code-review kit merged.** `/verify-code`, `/pr-code-review`, `/re-review`, `/review-report`, `/address-review`, `/verify-functional`, `/review-help`, the `pr-reviewer` agent, scan, lenses, PDF reports and the Klearcom overlay. The older duplicate review commands were removed. Optional `--with-hook` (pre-push) and `--with-ci`.
- **Klearcom rules.** `rules/klearcom-core.md`, `klearcom-ui.md`, `klearcom-api.md` (from the `kc-app-testing` and `kc-api-testing` `AGENTS.md`) and `rules/generic.md`. The nearest repo `AGENTS.md` wins.
- **Hybrid model.** `run-context.mjs`, `check-rules.mjs`, `check-rule-drift.mjs`, `run-doctor.mjs`, `run-qa-defects.mjs`, `update-check.mjs`. Scripts do deterministic work; the model designs, writes and judges.
- **Commands.** Removed `/quality-gate`, `/commit`, `/generate-e2e-tests` (now an alias of `/generate-ui-tests`), `/setup-integrations` (now `/setup`) and the `e2e-tester` agent (merged into `ui-tester`). `/dismiss-finding` and `/update-rules` are installed but not listed in help.
- **Removed.** The scaffold engine (`context-kit/`), all non-QA packs, dev flows, Bitbucket support and org-specific content. Jira, Confluence, GitHub and Copilot support stay.
- `npm test` runs the kit validator, the kit tests and the code-review tests.

## Earlier

Before 3.0.0 the kit scaffolded context files into each repo (versions 1.x and 2.x).
