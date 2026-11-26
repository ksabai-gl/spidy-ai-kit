# Commands — {{REPO_NAME}}

Unit: `{{UNIT_TEST_CMD}}` · E2e: `{{E2E_TEST_CMD}}`

See {{MANIFEST_FILE}} scripts — [CONFIRM and document key scripts here].

**Testing:** [testing.md](./testing.md)

**Every slash command:** [command-rules.md](./command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply. A command that **finished** ends with **one** `Next: /<command>` (chain in the rules); if it stopped or failed, it says what it needs instead. **Do not create or edit until the user approves.** If info is missing, ask and stop. No redundant code. Ask permission before `/update-context`; then follow the new context. Cross-repo leftover: `/cross-repo-ticket` if the other folder is in the workspace.

## Daily (agent mode)

`/ticket` → `/check` → `/ship`. QA: `/qa <KEY> [unit|integration|e2e|ui|api|regression|cd|all]`. One-time: `/setup`. Details: [agents.md](./agents.md) · CD: [testing/cd-testing.md](./testing/cd-testing.md). The step commands below still work one by one.

## Ticket path (execute in this order)

1. `/analyze-ticket` — paste headline + description → plan in one reply (two tables: Scope IN / OUT, Files). One question only if a wrong choice would change behaviour, an API, data, permissions, or security. Key only → fetch Jira first. **No code.** Saves `docs/reports/<TICKET>-plan.md`.
2. New capability / architecture? `/create-sdr` (two turns: analyze open linked codebases; then full SDR after **yes**). Template: [architecture/sdr.template.md](./architecture/sdr.template.md).  
3. Other remotes leftover? `/cross-repo-ticket` (all involved folders open; same two turns). N remotes → N PRs.  
4. Scope wrong? Stay on `/analyze-ticket`. Rewrite the plan tables. Do not edit `AGENTS.md`.  
5. **Ready: Yes** → `/generate-code`  
6. `/generate-unit-tests` then `/generate-integration-tests` (only layers this ticket changed)  
7. `/generate-e2e-tests` **only** if this repo already has playwright/cypress/selenium  
8. `/quality-gate` (live `{{MANIFEST_FILE}}`; report; **stop** if fail; fix after yes **or** explicit continue-despite-fail) → `/code-review` → `/final-report` → `/commit push` → `/commit pr`

QA path (not part of the order above): `/generate-ui-tests`, `/generate-api-tests`, `/generate-regression`. Run one only when asked. Each one previews, stops, and writes after yes.

Lasting repo rule (leads): `/update-context`.

| Command | Input | Do | Don’t |
|---------|-------|----|--------|
| `/analyze-ticket` | Paste or Jira key | Plan in one reply; one question only when blocked; save the plan file | Write code; read files end to end; invent files, repos, or acceptance criteria |
| `/create-sdr` | Jira / PRD + open repos | Turn 1 evidence **stop**; Turn 2 full SDR from template after **yes** | Invent services/tables; write product code; skip codebase search |
| `/cross-repo-ticket` | Jira + 2+ open folders | Turn 1 reading **stop**; then per repo: Scope + **Files to change** + merge order | One PR for two remotes; plan in Turn 1; edit any folder here |
| `/update-context` | Lasting convention | `AGENTS.md` first | Encode a Jira id |
| `/generate-code` | Ready: Yes | Propose files, **stop**, then IN SCOPE after yes | Edit before approval; work the plan did not name |
| `/generate-unit-tests` | Changed hooks/utils | Propose tests, **stop**, then write after yes | Patch `src/` to go green |
| `/generate-integration-tests` | Changed UI/provider | Propose tests, **stop**, then write after yes | Mix with unit command |
| `/generate-e2e-tests` | Flow + existing runner | Propose specs, **stop**, then write after yes | Invent Playwright |
| `/generate-ui-tests` | One screen, suite folder already in this frontend repo | Propose the spec, **stop**, then write after yes | Install Playwright; write a full journey; use this on the ticket path |
| `/generate-api-tests` | One endpoint, runner already in this repo | Propose the test, **stop**, then write after yes | Add Postman, JMeter, or a new framework |
| `/generate-regression` | Critical path in the shared Playwright repo | Propose the spec, **stop**, then write after yes | Write it in a developer repo; create the Excel report |
| `/quality-gate` | This repo’s `{{MANIFEST_FILE}}` + `.cursor/scripts/run-quality-gate.mjs` | Run in **terminal**; paste output; **stop** if fail; fix after yes **or** explicit waive | Invent tools; judge pass/fail without running; mix with `/code-review`; stall on audit |
| `/code-review` | Diff vs base | Findings `file:line` vs `AGENTS.md`; gate passed **or** explicit waive | Run lint/test here; treat this command as a waive; patch files in the same turn |
| `/final-report` | Measured test output + `token-usage-summarize.mjs` when log has counts | Named leftovers | Invent tokens / % |
| `/commit push` | Current feature branch | File table + draft push, **stop**, then fetch + `pull --ff-only` + `git push` after yes | Merge `{{PR_BASE}}`; `--force`; push from `{{PR_BASE}}`; unasked `.md` / kit / reports |
| `/commit pr` | Feature branch already on origin | Draft PR, **stop**, gate passed **or** explicit waive, then create the pull request after yes (GitHub when origin is GitHub, Bitbucket when origin is Bitbucket) | Merge `{{PR_BASE}}` or the PR; invent CI jobs; mix kit files; `gh`; create while on `{{PR_BASE}}` |
| `/help` | none / `<command>` / `flow` | List commands, or one command's Purpose/Use-when/Example | Run other commands; print more than 25 lines |
| `/setup-context` | `<repo-path>` | First-time install of kit files | Overwrite `AGENTS.md` without opt-in |
| `/sync-context` | `<repo-path>` | Refresh kit files in this repo | Skip preview |
| `/sync-context-all` | `<repos-root>` (optional) | Refresh kit in every code repo under root | Include non-code folders |

