# AGENTS.md — {{REPO_NAME}}

> Scaffolded by **ai-context-kit**. Fill [CONFIRM] items. Reference: **{{REFERENCE_REPO}}** (similar repo in your org — not hardcoded).

## Project overview

**{{REPO_TYPE}}** — {{LANGUAGE_LABEL}}, built with **{{BUILD_SYSTEM}}**. [CONFIRM what this tool owns].

## Build tool

Use **{{BUILD_SYSTEM}}** only. Primary manifest: `{{MANIFEST_FILE}}`. There is **no** `package.json` here — do not
suggest `yarn`, `npm`, Vitest, Jest, Maven, or Gradle unless this repo gains those files later.

## Commands

| Task | Command |
|------|---------|
| Bundle JS | `{{BUNDLE_CMD}}` |
| Bundle (no make) | `{{BUNDLE_CMD_ALT}}` |
| Docker build | `{{BUILD_CMD}}` |
| Run locally | `{{DOCKER_UP_CMD}}` |
| Stop | `{{DOCKER_DOWN_CMD}}` |
| Unit tests | `{{UNIT_TEST_CMD}}` |
| E2e | `{{E2E_TEST_CMD}}` |


## Code structure

| Path | Role |
|------|------|
{{STRUCTURE_TABLE_ROWS}}

Confirm each row above before relying on it.

## Non-negotiable conventions

- **JS bundle:** after edits under `scripts/common/`, run `{{BUNDLE_CMD}}` (or `{{BUNDLE_CMD_ALT}}` on Windows without make).
- **Deploy / run:** Docker only — `{{BUILD_CMD}}` then `{{DOCKER_UP_CMD}}`.
- **Tests:** no automated runner in this repo — manual browser verify only unless tests are added later.
- **Lint / test / build:** bundle + Docker build must pass before done.
- **Commits:** Conventional commits.

## Test strategy (this repo)

| Layer | This repo | Path | Command |
|-------|-----------|------|---------|
{{TESTING_LAYERS_TABLE}}

**Unit / integration / e2e** — **N/A here** unless this repo gains a test runner. Do not add Vitest, Jest,
Playwright, or Cypress without team approval. Manual browser verify is acceptable for small admin changes.

See [docs/testing/static-admin.md](docs/testing/static-admin.md).

## AI commands — analyze first (Cursor, Claude, Copilot)

1. A pasted repo path is where to search. From the headline and description, open only the matching source lines. Do not open `docs/`, command files, or other `.md` files unless the ticket names that file. Do not read a file end to end. Do not open it again while planning. After yes, `/generate-code` reads those lines once.
2. Do **not** invent files, tools, tests, or npm/yarn commands that are not here.
3. Do **not** say **N/A** until you searched and can cite a path or build file.
4. Do **not** suggest extra slash commands unless they apply to this repo **and** this ticket.
5. If nothing relevant: say what you checked + ask — do not hallucinate or create placeholders.
6. **Test commands do not change production code.** Keep failing manual checks in the report; developers own the product fix.
7. **Human approval before create / edit.** Slash command ≠ permission to change files. Propose in chat, **stop**, wait for **yes / apply / go**.
8. **Git / scaffold:** do not commit, push, or `--overwrite-agents` unless the user asked. **`/push-code`** analyzes files then pushes this feature branch (no unasked `.md`/kit; no merge of `{{PR_BASE}}`). **`/create-pr`** opens the Bitbucket PR (does not merge).
9. **Paste is the ticket.** A headline and description: do not call Jira or Confluence. A key or URL alone: fetch that issue. Search only this repo. If the file already does what the ticket asks, say `already done` and do not plan a change. Ask **one** question and stop only when a wrong choice would change behaviour, an API, data, permissions, or security.
10. **Crisp chat.** Tables and bullets only. Exact plan / preview / result.
11. **One next step.** A command that **finished** ends with `Next: /<command>` + why.

## Skills (auto-loaded capabilities, generated alongside this context)

Detected for this stack: {{SKILLS_SUGGESTED}}

{{SKILLS_TABLE}}

## Slash commands

| Command | Purpose |
|---------|---------|
| `/analyze-ticket` | Two turns: Jira + this repo + **Repos** table; confirm; then Scope + plan after yes |
| `/analyze-repo` | No Jira. Stack / find file / deps / compare **open** folders. Path-only → ask intent first |
| `/create-sdr` | Two turns: analyze linked codebases; then Solution Design Record (TOC, C4, tables) |
| `/cross-repo-ticket` | Same two turns; 2+ repos: one plan per repo, N PRs (producers first) |
| `/update-context` | Lasting repo rules |
| `/generate-code` | Implement |
| `/generate-unit-tests` | **N/A here** — no test runner |
| `/generate-integration-tests` | **N/A here** — no test runner |
| `/generate-e2e-tests` | **N/A here** — manual browser verify only |
| `/verify-ui` | Manual/MCP browser check that a UI change renders (bounded to 3 fix cycles) |
| `/quality-gate` | Bundle + Docker for **diff only**; report; **stop** if fail |
| `/code-review` | Review ticket files vs base (not lint/test) |
| `/final-report` | Final ticket report after `/code-review` |
| `/commit` | Draft + create a Conventional Commit (ticket key from branch name) |
| `/push-code` | Analyze files, then push this feature branch |
| `/create-pr` | Open Bitbucket PR: feature branch → **{{PR_BASE}}** (does **not** merge) |
| `/address-review` | Reviewer comments → **analyze first, stop**; fix only after approval |

Same commands in **Cursor** (`.cursor/commands/`), **Claude** (`.claude/commands/`), **Copilot** (`.github/prompts/<name>.prompt.md`). Do not open the links below.

- **AI guide:** [docs/ai-assisted-development.md](docs/ai-assisted-development.md)
- **Commands (do / don’t):** [docs/commands.md](docs/commands.md)
- **Testing / QA:** [docs/testing.md](docs/testing.md)
- **Static admin notes:** [docs/testing/static-admin.md](docs/testing/static-admin.md)
- **Validation gate:** [docs/testing/validation-gate.md](docs/testing/validation-gate.md)
- **Context authoring standards:** [docs/context-authoring-standards.md](docs/context-authoring-standards.md)
