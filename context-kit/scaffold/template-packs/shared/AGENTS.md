# AGENTS.md — {{REPO_NAME}}

> Scaffolded by **ai-context-kit**. Fill [CONFIRM] items. Reference: **{{REFERENCE_REPO}}** (similar repo in your org — not hardcoded).

## Project overview

**{{REPO_TYPE}}** — React {{REACT_VERSION}}, TypeScript, [CONFIRM stack details].

## Package manager

Use **{{PACKAGE_MANAGER}}** only.

## Commands

| Task | Command |
|------|---------|
| Unit tests | `{{UNIT_TEST_CMD}}` |
| E2e | `{{E2E_TEST_CMD}}` |

Full: [docs/commands.md](docs/commands.md)

## Code structure

| Path | Role |
|------|------|
{{STRUCTURE_TABLE_ROWS}}

## Non-negotiable conventions

- **Tests:** import from **{{TEST_IMPORT}}** — [CONFIRM mocking rules]
- **i18n:** `useTranslation(['{{I18N_NAMESPACE}}'])` — no hard-coded UI strings
- **Lint / test / build:** must pass before done
- {{ROUTER_NOTE}}
- **Commits:** Conventional commits

## AI commands — analyze first (Cursor, Claude, Copilot)

Full: [docs/command-rules.md](docs/command-rules.md)

1. Read **this** repo first (`package.json`, folders, `AGENTS.md`).
2. Do **not** invent files, tools, or tests that are not here.
3. Do **not** say **N/A** until you searched and can cite a path or `package.json`.
4. Do **not** suggest extra slash commands unless they apply to this repo **and** this ticket.
5. If nothing relevant: say what you checked + ask — do not hallucinate or create placeholders.
6. **Test commands do not change production code.** Keep failing tests in the report; developers own the product fix.
7. **Human approval before create / edit.** Slash command ≠ permission to change files. Propose in chat, **stop**, wait for **yes / apply / go**. `/quality-gate` and `/address-review`: report first — they can be wrong to auto-fix.
8. **Git / scaffold:** do not commit, push, or `--overwrite-agents` unless the user asked. Before push or `/create-pr`: fetch, pull this branch, merge `origin/{{PR_BASE}}`; stop on conflicts.

## Skills (optional — not required for context)

Suggested: {{SKILLS_SUGGESTED}}

```powershell
{{SKILLS_INSTALL_CMD}}
```

## Slash commands

| Command | Purpose |
|---------|---------|
| `/analyze-ticket` | Two turns: Jira + linked Confluence reading, then Scope + plan after yes |
| `/cross-repo-ticket` | Same two turns; 2+ repos: one plan per repo, N PRs (producers first) |
| `/refine-analysis` | Correct v1 analysis |
| `/update-context` | Lasting repo rules |
| `/generate-code` | Implement |
| `/generate-unit-tests` | Unit (hooks / utils) |
| `/generate-integration-tests` | Integration (component + MSW) |
| {{GENERATE_E2E_COMMAND}} | E2e / browser automation |
| `/quality-gate` | Live `package.json` scripts; report; **stop** if fail; fix after yes **or** explicit continue-despite-fail |
| `/code-review` | Review ticket files vs base (not lint/test) |
| `/final-report` | Final ticket report after `/code-review` (includes review findings) |
| `/create-pr` | PR → **{{PR_BASE}}** |
| `/address-review` | Reviewer comments → **analyze first, stop**; fix only after approval. Re-run to re-verify |

Same commands in **Cursor** (`.cursor/commands/`), **Claude** (`.claude/commands/`), **Copilot** (`.github/prompts/`).

- **AI guide:** [docs/ai-assisted-development.md](docs/ai-assisted-development.md)
- **Commands (do / don’t):** [docs/commands.md](docs/commands.md)
- **Testing / QA:** [docs/testing.md](docs/testing.md)
- **Validation gate:** [docs/testing/validation-gate.md](docs/testing/validation-gate.md)
