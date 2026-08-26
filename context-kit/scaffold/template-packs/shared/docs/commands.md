# Commands — {{REPO_NAME}}

Unit: `{{UNIT_TEST_CMD}}` · E2e: `{{E2E_TEST_CMD}}`

See package.json scripts — [CONFIRM and document key scripts here].

**Testing:** [testing.md](./testing.md)

**Every slash command:** [command-rules.md](./command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply. **Do not create or edit until the user approves.** Cross-repo leftover: `/cross-repo-ticket` if the other folder is in the workspace.

## Ticket path (execute in this order)

1. `/analyze-ticket` — two turns: Jira + linked Confluence **reading** (stop), then after **yes** Scope + plan. **No code.**  
2. Other remotes leftover? `/cross-repo-ticket` (all involved folders open; same two turns). N remotes → N PRs.  
3. Scope wrong? `/refine-analysis` (v1 + corrections). Do not edit `AGENTS.md`.  
4. **Ready: Yes** → `/generate-code`  
5. `/generate-unit-tests` then `/generate-integration-tests` (only layers this ticket changed)  
6. `/generate-e2e-tests` **only** if this repo already has playwright/cypress/selenium  
7. `/quality-gate` (live `package.json`; report; **stop** if fail; fix after yes **or** explicit continue-despite-fail) → `/code-review` → `/final-report` → `/create-pr`  
8. Reviewer comments? `/address-review` (paste comments) — **analysis only until you approve**. Re-run after push to re-verify.

Lasting repo rule (leads): `/update-context`.

| Command | Input | Do | Don’t |
|---------|-------|----|--------|
| `/analyze-ticket` | Jira key | Turn 1 **stop**; Confluence link **or** search from Jira text; ask paste only if that fails | Write code; plan in Turn 1; crawl a space; invent Confluence |
| `/cross-repo-ticket` | Jira + 2+ open folders | Turn 1 reading **stop**; then one plan per remote | One PR for two remotes; plan in Turn 1 |
| `/refine-analysis` | v1 + corrections | User corrections win | Put one-ticket scope in `AGENTS.md` |
| `/update-context` | Lasting convention | `AGENTS.md` first | Encode a Jira id |
| `/generate-code` | Ready: Yes | Propose files, **stop**, then IN SCOPE after yes | Edit before approval; LIMITED leftovers |
| `/generate-unit-tests` | Changed hooks/utils | Propose tests, **stop**, then write after yes | Patch `src/` to go green |
| `/generate-integration-tests` | Changed UI/provider | Propose tests, **stop**, then write after yes | Mix with unit command |
| `/generate-e2e-tests` | Flow + existing runner | Propose specs, **stop**, then write after yes | Invent Playwright |
| `/quality-gate` | This repo’s `package.json` | Re-read scripts; run; table; **stop** if fail; fix after yes **or** explicit continue-despite-fail | Invent Prettier/`sonar-scanner`; mix with `/code-review`; fix or continue in Turn 1 |
| `/code-review` | Diff vs base | Findings `file:line` vs `AGENTS.md`; gate passed **or** explicit waive | Run lint/test here; treat this command as a waive; patch files in the same turn |
| `/final-report` | Measured test output | Named leftovers | Invent tokens / % |
| `/create-pr` | Ticket-only branch | Draft PR, **stop**, gate passed **or** explicit waive, sync, then open after yes | Open PR on a failed gate without waive; invent CI jobs; mix kit files; force-push |
| `/address-review` | PR URL + pasted comments | Classify valid/invalid; **stop**; fix after yes | Implement every comment; apply a bad suggestion; auto-push |

