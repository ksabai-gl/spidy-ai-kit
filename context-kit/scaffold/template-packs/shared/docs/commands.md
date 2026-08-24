# Commands — {{REPO_NAME}}

Unit: `{{UNIT_TEST_CMD}}` · E2e: `{{E2E_TEST_CMD}}`

See package.json scripts — [CONFIRM and document key scripts here].

**Testing:** [testing.md](./testing.md)

**Every slash command:** [command-rules.md](./command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply. Cross-repo leftover: `/cross-repo-ticket` if the other folder is in the workspace.

## Ticket path (execute in this order)

1. `/analyze-ticket` — Jira (+ Confluence if you have it). **No code.** Scope: IN / OUT / LIMITED / IRRELEVANT.  
2. Other remotes leftover? `/cross-repo-ticket` (all involved folders open). N remotes → N PRs.  
3. Scope wrong? `/refine-analysis` (v1 + corrections). Do not edit `AGENTS.md`.  
4. **Ready: Yes** → `/generate-code`  
5. `/generate-unit-tests` then `/generate-integration-tests` (only layers this ticket changed)  
6. `/generate-e2e-tests` **only** if this repo already has playwright/cypress/selenium  
7. `/code-review` → `/final-report` → `/create-pr` (one Git remote = one Bitbucket PR)  
8. Reviewer comments? `/address-review` (paste comments). Re-run after push to re-verify.

Lasting repo rule (leads): `/update-context`.

| Command | Input | Do | Don’t |
|---------|-------|----|--------|
| `/analyze-ticket` | Jira (+ Confluence) | Cite real paths; leftovers LIMITED | Write code; treat Jira as 100% spec |
| `/cross-repo-ticket` | Jira + 2+ open folders | Stop if folder missing; producers first | One PR for two remotes |
| `/refine-analysis` | v1 + corrections | User corrections win | Put one-ticket scope in `AGENTS.md` |
| `/update-context` | Lasting convention | `AGENTS.md` first | Encode a Jira id |
| `/generate-code` | Ready: Yes | IN SCOPE in this repo | Before Ready: Yes; LIMITED leftovers |
| `/generate-unit-tests` | Changed hooks/utils | Keep failing tests | Patch `src/` to go green |
| `/generate-integration-tests` | Changed UI/provider | Same runner as unit | Mix with unit command |
| `/generate-e2e-tests` | Flow + existing runner | Cite `package.json` | Invent Playwright |
| `/code-review` | Diff vs base | `file:line` vs `AGENTS.md` | Skip; paste checklist as review |
| `/final-report` | Measured test output | Named leftovers | Invent tokens / % |
| `/create-pr` | Ticket-only branch | Same Jira; Depends-on if consumer | Mix kit files into a product PR |
| `/address-review` | PR URL + pasted comments | Classify; fix this repo; push only if asked | Implement every comment; auto-push; copy other-repo files |

