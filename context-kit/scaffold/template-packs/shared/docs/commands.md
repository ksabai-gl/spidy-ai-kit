# Commands â€” {{REPO_NAME}}

Unit: `{{UNIT_TEST_CMD}}` Â· E2e: `{{E2E_TEST_CMD}}`

See {{MANIFEST_FILE}} scripts â€” [CONFIRM and document key scripts here].

**Testing:** [testing.md](./testing.md)

**Every slash command:** [command-rules.md](./command-rules.md) â€” analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply. A command that **finished** ends with **one** `Next: /<command>` (chain in the rules); if it stopped or failed, it says what it needs instead. **Do not create or edit until the user approves.** If info is missing, ask and stop. No redundant code. Ask permission before `/update-context`; then follow the new context. Cross-repo leftover: `/cross-repo-ticket` if the other folder is in the workspace.

## Ticket path (execute in this order)

1. `/analyze-ticket` â€” two turns: Jira headline + description + this repo + type + **Repos** table (this repo enough or named remotes). Confirm (stop). Confluence only if Jira not enough. Then after **yes** Scope + plan. **No code.**  
2. New capability / architecture? `/create-sdr` (two turns: analyze open linked codebases; then full SDR after **yes**). Template: [architecture/sdr.template.md](./architecture/sdr.template.md).  
3. Other remotes leftover? `/cross-repo-ticket` (all involved folders open; same two turns). N remotes â†’ N PRs.  
4. Scope wrong? Stay on `/analyze-ticket`. Rewrite the plan tables. Do not edit `AGENTS.md`.  
5. **Ready: Yes** â†’ `/generate-code`  
6. `/generate-unit-tests` then `/generate-integration-tests` (only layers this ticket changed)  
7. `/generate-e2e-tests` **only** if this repo already has playwright/cypress/selenium  
8. `/quality-gate` (live `{{MANIFEST_FILE}}`; report; **stop** if fail; fix after yes **or** explicit continue-despite-fail) â†’ `/code-review` â†’ `/final-report` â†’ `/push-code` â†’ `/create-pr`  
9. Reviewer comments? `/address-review` (paste comments) â€” **analysis only until you approve**. Re-run after push to re-verify.

Lasting repo rule (leads): `/update-context`.

| Command | Input | Do | Donâ€™t |
|---------|-------|----|--------|
| `/analyze-ticket` | Jira key | Turn 1 **stop**; **Repos** table; Confluence link **or** search from Jira text; ask paste only if that fails | Write code; plan in Turn 1; invent a remote; crawl a space |
| `/analyze-repo` | Repo path + optional question | Path-only → ask intent; then stack / matching paths / deps; compare only if other folder is **open** | Jira; write code; invent remotes; browse Bitbucket |
| `/create-sdr` | Jira / PRD + open repos | Turn 1 evidence **stop**; Turn 2 full SDR from template after **yes** | Invent services/tables; write product code; skip codebase search |
| `/cross-repo-ticket` | Jira + 2+ open folders | Turn 1 reading **stop**; then per repo: Scope + **Files to change** + merge order | One PR for two remotes; plan in Turn 1; edit any folder here |
| `/update-context` | Lasting convention | `AGENTS.md` first | Encode a Jira id |
| `/generate-code` | Ready: Yes | Propose files, **stop**, then IN SCOPE after yes | Edit before approval; LIMITED leftovers |
| `/generate-unit-tests` | Changed hooks/utils | Propose tests, **stop**, then write after yes | Patch `src/` to go green |
| `/generate-integration-tests` | Changed UI/provider | Propose tests, **stop**, then write after yes | Mix with unit command |
| `/generate-e2e-tests` | Flow + existing runner | Propose specs, **stop**, then write after yes | Invent Playwright |
| `/quality-gate` | This repo’s `{{MANIFEST_FILE}}` + `.cursor/scripts/run-quality-gate.mjs` | Run in **terminal**; paste output; **stop** if fail; fix after yes **or** explicit waive | Invent tools; judge pass/fail without running; mix with `/code-review`; stall on audit |
| `/code-review` | Diff vs base | Findings `file:line` vs `AGENTS.md`; gate passed **or** explicit waive | Run lint/test here; treat this command as a waive; patch files in the same turn |
| `/final-report` | Measured test output + `token-usage-summarize.mjs` when log has counts | Named leftovers | Invent tokens / % |
| `/push-code` | Current feature branch | File table + draft push, **stop**, then fetch + `pull --ff-only` + `git push` after yes | Merge `{{PR_BASE}}`; `--force`; push from `{{PR_BASE}}`; unasked `.md` / kit / reports |
| `/create-pr` | Feature branch already on origin | Draft PR, **stop**, gate passed **or** explicit waive, then create Bitbucket PR after yes | Merge `{{PR_BASE}}` or the PR; invent CI jobs; mix kit files; `gh`; create while on `{{PR_BASE}}` |
| `/address-review` | PR URL + pasted comments | Classify valid/invalid; **stop**; fix after yes | Implement every comment; apply a bad suggestion; auto-push |
| `/help` | none / `<command>` / `flow` | List commands, or one command's Purpose/Use-when/Example | Run other commands; print more than 25 lines |
| `/setup-context` | `<repo-path>` | First-time install of kit files | Overwrite `AGENTS.md` without opt-in |
| `/sync-context` | `<repo-path>` | Refresh kit files in this repo | Skip preview |
| `/sync-context-all` | `<repos-root>` (optional) | Refresh kit in every code repo under root | Include non-code folders |
| `/rollback-last` | none | Undo files from last `/generate-code` apply | `reset --hard`; force-push; touch `.git/` |
| `/fix-terminal` | none / `tests` / `quality-gate` | Read the **last recorded** `run-tests.mjs` / `run-quality-gate.mjs` failure from `.cursor/last-run/*.json` (no re-paste needed); propose a fix, **stop**, fix after yes | Re-run the failing script "to confirm"; invent a failure not in the recorded file; edit past what the failure names |

