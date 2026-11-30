# Copilot instructions — {{REPO_NAME}}

> **Canonical rules live in [`AGENTS.md`](../AGENTS.md).** Keep this file in sync when AGENTS changes.  
> Copilot agent prompts are **full procedures** under [`.github/prompts/`](prompts/) — same content and slash names as Cursor (`.cursor/commands/`). Do **not** treat prompts as stubs that only link to Cursor files.

**{{REPO_TYPE}}** — {{LANGUAGE_LABEL}}. Package manager: **{{PACKAGE_MANAGER}}**. Reference: **{{REFERENCE_REPO}}**.

## How to run slash commands in Copilot

1. Open **Chat / Agent** in VS Code or Visual Studio.
2. Run the matching prompt from [`.github/prompts/`](prompts/) (e.g. `/analyze-ticket` → `analyze-ticket.prompt.md`).
3. Follow that prompt's **full body** (Preview → stop → yes). Same discipline as Cursor.
4. Agent mode: `/ticket`, `/qa` hand each step to a custom agent in [`.github/agents/`](agents/).
5. Path-scoped extras: [`.github/instructions/`](instructions/).

## Commands

| Task | Command |
|------|---------|
| Run the suite | `{{E2E_TEST_CMD}}` |
| One spec | `npx playwright test <path/to/file.spec.ts>` (or your runner's equivalent) |

Do not open `docs/` or other `.md` files unless the ticket names that file.

## Code structure

| Path | Role |
|------|------|
{{STRUCTURE_TABLE_ROWS}}

## Non-negotiables

- Tests: reuse **{{TEST_IMPORT}}**; locators live in page objects, not specs
- Never weaken an assertion to make a test pass; a real product bug stays a failing test
- Checks: `/check` (gate → review → report) is a script — it reports first and stops on a failure. Fix after yes, or continue only on an explicit waive.
- Commits: Conventional commits

## AI commands — analyze first (same as Cursor / Claude)

1. A pasted repo path is where to search. From the headline and description, open only the matching source lines. Do not open `docs/`, command files, or other `.md` files unless the ticket names that file. Do not read a file end to end. Do not open it again while planning. After yes, `/generate-code` reads those lines once.
2. Do **not** invent files, tools, or tests that are not here.
3. Do **not** say **N/A** until you searched and can cite evidence.
4. Do **not** suggest extra slash commands unless they apply here **and** this ticket.
5. If nothing relevant: say what you checked + ask — do not hallucinate.
6. **This is a test repo.** Fix tests, page objects, fixtures and data only; a product bug is reported, not hidden. Never point a run at production.
7. **Preview -> stop -> yes -> then apply.** Print will-apply vs will-ignore, **stop**, wait for **yes / apply / go**.
8. **Git / scaffold:** do not commit, push, or `--overwrite-agents` unless the user asked. `/commit push` pushes this feature branch (no merge of `{{PR_BASE}}`). `/commit pr` opens the pull request on GitHub, or on Bitbucket when that is the origin (does not merge).
9. **Not enough info -> ask and stop.** Read `AGENTS.md` once per chat; re-read only after `/update-context`. Ask permission before `/update-context`.
10. **Crisp chat.** Tables and bullets only. Exact plan / preview / result.

## Plain prompts

A request without a slash command follows the same path. Say the mapping in one line, then wait for yes:

| They say | Run |
|---|---|
| a ticket key, a pasted ticket, "work on / fix / implement …" | `/ticket` |
| "plan only", "analyze this ticket" | `/analyze-ticket` |
| "test this", "only API / UI / regression / CD tests" | `/qa <KEY> <layer>` |
| "lint", "run the tests", "check my code", "review it" | `/check` — a script. Do not run lint or tests as a model turn |
| "commit", "push", "raise the PR" | `/ship` — a script |
| "set up Jira / GitHub", "refresh the kit" | `/setup` |
| a question about the code | answer it — no command |

A plain prompt never writes, commits, or pushes without the same preview and yes.

## Slash commands (Copilot prompt = Cursor command name)

| Daily | Prompt |
|---|---|
| `/ticket` · `/check` · `/ship` · `/qa` · `/setup` · `/help` | `ticket` · `check` · `ship` · `qa` · `setup` · `help` `.prompt.md` |

Leads: `cross-repo-ticket`, `create-sdr`, `update-context`. Step prompts (`analyze-ticket`, `generate-*`, `quality-gate`, `code-review`, `final-report`, `commit`, `setup-*`, `sync-*`) stay in [`.github/prompts/`](prompts/) — `/help advanced` lists them.

## Path-specific instructions

See [`.github/instructions/`](instructions/) for `applyTo` scoped guidance (api, components, hooks, stories, tests).
