# Copilot instructions — {{REPO_NAME}}

> **Canonical rules live in [`AGENTS.md`](../AGENTS.md).** Keep this file in sync when AGENTS changes.  
> Copilot agent prompts are **full procedures** under [`.github/prompts/`](prompts/) — same content and slash names as Cursor (`.cursor/commands/`). Do **not** treat prompts as stubs that only link to Cursor files.

**{{REPO_TYPE}}** — React {{REACT_VERSION}}, TypeScript. Package manager: **{{PACKAGE_MANAGER}}**. Reference: **{{REFERENCE_REPO}}**.

## How to run slash commands in Copilot

1. Open **Chat / Agent** in VS Code or Visual Studio.
2. Run the matching prompt from [`.github/prompts/`](prompts/) (e.g. `/analyze-ticket` → `analyze-ticket.prompt.md`).
3. Follow that prompt's **full body** (Turn 1 / Turn 2, Preview → stop → yes). Same discipline as Cursor.
4. Path-scoped extras: [`.github/instructions/`](instructions/).

## Commands

| Task | Command |
|------|---------|
| Unit tests | `{{UNIT_TEST_CMD}}` |
| E2e | `{{E2E_TEST_CMD}}` |

Do not open `docs/` or other `.md` files unless the ticket names that file.

## Code structure

| Path | Role |
|------|------|
{{STRUCTURE_TABLE_ROWS}}

## Non-negotiables

- Tests: import from **{{TEST_IMPORT}}**
- i18n: `useTranslation(['{{I18N_NAMESPACE}}'])` — no hard-coded UI strings
- Quality gate: `/quality-gate` (this repo's lint / test / build; format only if that script exists; dependency advisories high/critical, **60s max**). **Stop** if fail; fix after yes **or** continue despite fail only on explicit waive. `/code-review` is separate.
- {{ROUTER_NOTE}}
- Commits: Conventional commits

## AI commands — analyze first (same as Cursor / Claude)

1. A pasted repo path is where to search. From the headline and description, open only the matching source lines. Do not open `docs/`, command files, or other `.md` files unless the ticket names that file. Do not read a file end to end. Do not open it again while planning. After yes, `/generate-code` reads those lines once.
2. Do **not** invent files, tools, or tests that are not here.
3. Do **not** say **N/A** until you searched and can cite evidence.
4. Do **not** suggest extra slash commands unless they apply here **and** this ticket.
5. If nothing relevant: say what you checked + ask — do not hallucinate.
6. **Test commands do not change production code.** Keep failing tests in the report; developers own the product fix.
7. **Preview -> stop -> yes -> then apply.** Print will-apply vs will-ignore, **stop**, wait for **yes / apply / go**.
8. **Git / scaffold:** do not commit, push, or `--overwrite-agents` unless the user asked. `/push-code` pushes this feature branch (no merge of `{{PR_BASE}}`). `/create-pr` opens the Bitbucket PR (does not merge).
9. **Not enough info -> ask and stop.** Read `AGENTS.md` once per chat; re-read only after `/update-context`. Ask permission before `/update-context`.
10. **Crisp chat.** Tables and bullets only. Exact plan / preview / result.

## Slash commands (Copilot prompt = Cursor command name)

| Prompt (`.github/prompts/`) | Purpose |
|-----------------------------|---------|
| `analyze-ticket.prompt.md` | Paste enough → plan in one reply; one question only when blocked |
| `analyze-repo.prompt.md` | No Jira. Stack / component / deps / compare open folders |
| `create-sdr.prompt.md` | Two turns: linked codebases then Solution Design Record |
| `cross-repo-ticket.prompt.md` | 2+ repos: one plan per repo |
| `update-context.prompt.md` | Lasting repo rules |
| `generate-code.prompt.md` | Implement after Ready: Yes |
| `generate-unit-tests.prompt.md` | Unit (hooks / utils) |
| `generate-integration-tests.prompt.md` | Integration (component + MSW) |
| `generate-e2e-tests.prompt.md` | E2e when this pack has a runner |
| `quality-gate.prompt.md` | Lint / test / build for diff; stop if fail |
| `code-review.prompt.md` | Review ticket files vs base |
| `final-report.prompt.md` | Final ticket report |
| `push-code.prompt.md` | Push feature branch |
| `create-pr.prompt.md` | Open Bitbucket PR (does not merge) |
| `address-review.prompt.md` | Reviewer comments — analyze first, stop |
| `help.prompt.md` | List or explain commands |
| `setup-context.prompt.md` | First-time kit install |
| `sync-context.prompt.md` | Refresh kit in this repo |
| `sync-context-all.prompt.md` | Refresh kit under a root |
| `rollback-last.prompt.md` | Undo last `/generate-code` apply |

## Path-specific instructions

See [`.github/instructions/`](instructions/) for `applyTo` scoped guidance (api, components, hooks, stories, tests).
