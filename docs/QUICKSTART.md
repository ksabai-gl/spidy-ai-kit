# generic AI kit: quick start

A few commands cover daily QA work. Every write waits for **yes**. Nothing merges itself.

## Once per machine

| Step | Do                                                                                                                  |
| ---- | ------------------------------------------------------------------------------------------------------------------- |
| 1    | Node.js 18+ on PATH, Git push access to GitHub                                                                      |
| 2    | In the ai-kit repo: `node install.mjs`, then restart Claude Code / reload Cursor. Nothing is copied into test repos |
| 3    | `/doctor` to check readiness. `/setup` to connect GitHub (and Jira when generic moves to it)                       |

## Once per repo

Nothing required. The kit reads the repo's `AGENTS.md`, or the global generic rules when there is none. Optional: copy `~/.ai-kit/templates/qa-context.md` to `docs/testing/qa-context.md` and fill it.

## Every change

| Type                                                           | What happens                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `/qa triage` â†’ `/qa rerun group <n> yes` â†’ `/qa fix group <n>` | failed run â†’ grouped causes â†’ confirm with no retries â†’ test-side fix preview â†’ **yes** â†’ re-run |
| `/qa <KEY> ui` (or `api`, `regression`, `all`)                 | scope + cases â†’ **yes** â†’ tests â†’ run â†’ `/qa report yes`                                         |
| `/qa <KEY> ui from-recording` + pasted recording               | recording â†’ page objects + spec, weak locators flagged                                           |
| `/qa impact` Â· `/qa preflight`                                 | scripts: what a change affects Â· can this machine run the suite                                  |
| `/check` â†’ `/check yes`                                        | gate â†’ review scan â†’ report. Script, no model                                                    |
| `/verify-code`                                                 | self-review before push (Mandatory / Recommended / Optional)                                     |
| `/ship` â†’ `/ship yes`                                          | commit â†’ push â†’ GitHub PR. Never merges                                                          |
| `/pr-code-review <url>`                                        | reviewer: findings, score, merge recommendation, PDF                                             |

Lost? `/help` (Claude Code: `/kit-help`). Step commands: `/help advanced`.

## Before a PR

UI repo: `npm run lint:changed` and, for migrated modules, `npm run check:locators`. API repo: `npm run check` and `npm run test:unit`. Run Playwright with `--workers=1` and `--retries=0` for the spec you touched. Do not edit `playwright.config.ts`, `utils/env.ts` or `package.json` to fix one flaky test.

## Tips that save tokens and rework

- **New chat per task.** Every model turn re-sends the whole chat.
- **Scripts by slash command or exact phrase** (`/check yes`, `/ship yes`). Never ask the chat to lint, test, commit, or open the PR.
- **Name the exact test or file**, run `/qa triage` instead of pasting long logs, and fix a group rather than test by test.
- Generated folders stay out of AI context: `node_modules`, `playwright-report`, `stlc-evidence`. `test-results/` stays readable for `/qa fix`.
- See where tokens go: `node ~/.ai-kit/hooks/token-usage-summarize.mjs`.

