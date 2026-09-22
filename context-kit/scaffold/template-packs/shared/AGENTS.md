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
8. **Git / scaffold:** do not commit, push, or `--overwrite-agents` unless the user asked. **`/push-code`** analyzes files then pushes this feature branch (no unasked `.md`/kit; no merge of `{{PR_BASE}}`). **`/create-pr`** opens the Bitbucket PR (does not merge).
9. **Answer it yourself first; ask only when you really must.** Search this repo, Jira (incl. comments), then the linked page. Matches an existing pattern → decide it and say *“Assuming X, because `path`”*. Ask (**stop**) only when a wrong choice would hit behaviour / API / data / permissions / security — then **one or two plain questions** with your suggested answer, no internal labels. No redundant files. Re-read `AGENTS.md` every command. Ask permission before `/update-context`; after yes, follow the new context.
10. **Crisp chat.** Tables and bullets only. Exact plan / preview / result. No extra paragraphs or recap of these rules.
11. **One next step.** A command that **finished** ends with `Next: /<command>` + why (chain in [docs/command-rules.md](docs/command-rules.md)). Do not run it. If it stopped for approval, failed a gate, or is Ready: No, say **what you need** instead.
12. **Benchmark every turn.** End **every** slash-command reply (including preview / stop / Ready: No) with the **Benchmark** table from that command’s footer (rule **0.H** in [docs/command-rules.md](docs/command-rules.md)). Never skip it after sync or on a short stop.

## Skills (auto-loaded capabilities, generated alongside this context)

Detected for this stack: {{SKILLS_SUGGESTED}}

{{SKILLS_TABLE}}

Claude's `SKILL.md` is the source of truth for each skill; the Cursor `.mdc` and Copilot `.instructions.md`
files point to it. Edit the Claude version first if a skill needs a repo-specific tweak, then update the
other two to match.

## Slash commands

| Command | Purpose |
|---------|---------|
| `/analyze-ticket` | Two turns: Jira + this repo + **Repos** table (this repo enough?); confirm; then Scope + plan after yes |
| `/analyze-repo` | No Jira. Stack / find component / deps / compare **open** folders. Path-only → ask intent first |
| `/create-sdr` | Two turns: analyze linked codebases; then Solution Design Record (TOC, C4, tables) |
| `/cross-repo-ticket` | Same two turns; 2+ repos: one plan per repo, N PRs (producers first) |
| `/refine-analysis` | Correct v1 analysis |
| `/update-context` | Lasting repo rules |
| `/generate-code` | Implement |
| `/generate-unit-tests` | Unit (hooks / utils) |
| `/generate-integration-tests` | Integration (component + MSW) |
| {{GENERATE_E2E_COMMAND}} | E2e / browser automation |
| `/verify-ui` | Live browser check that a UI change renders (bounded to 3 fix cycles) |
| `/quality-gate` | Offer terminal script first; run only after `run it`; paste output; **stop** if fail |
| `/code-review` | Review ticket files vs base (not lint/test) |
| `/final-report` | Final ticket report after `/code-review` (includes review findings) |
| `/commit` | Draft + create a Conventional Commit (ticket key from branch name) |
| `/push-code` | Analyze files, then push this feature branch (no unasked `.md`/kit; no merge of `{{PR_BASE}}`) |
| `/create-pr` | Open Bitbucket PR: feature branch → **{{PR_BASE}}** (does **not** merge) |
| `/address-review` | Reviewer comments → **analyze first, stop**; fix only after approval. Re-run to re-verify |

Same commands in **Cursor** (`.cursor/commands/`), **Claude** (`.claude/commands/`), **Copilot** (`.github/prompts/<name>.prompt.md` — **full procedure bodies**, same names as Cursor; plus [`.github/copilot-instructions.md`](.github/copilot-instructions.md) and [`.github/instructions/`](.github/instructions/)).

- **AI guide:** [docs/ai-assisted-development.md](docs/ai-assisted-development.md)
- **Commands (do / don’t):** [docs/commands.md](docs/commands.md)
- **Testing / QA:** [docs/testing.md](docs/testing.md)
- **Token usage:** [docs/testing/token-usage.md](docs/testing/token-usage.md)
- **Validation gate:** [docs/testing/validation-gate.md](docs/testing/validation-gate.md)
- **Context authoring standards:** [docs/context-authoring-standards.md](docs/context-authoring-standards.md)
- **Optional MCP tools:** [docs/mcp-tools.md](docs/mcp-tools.md)
