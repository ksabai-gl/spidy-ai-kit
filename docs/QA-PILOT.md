# QA pilot — prove the kit on a real suite

One or two QA engineers, one week, their real automation repo. The goal is evidence: does the kit fix real failures faster, with fewer tokens, without hiding real bugs?

## Before day 1 (30 minutes)

- [ ] Install the kit once on your machine: `node install.mjs` (in the ai-kit repo), then restart the editor. Nothing is copied into the automation repo.
- [ ] Optional: copy `~/.ai-kit/templates/qa-context.md` to the repo as `docs/testing/qa-context.md` and fill **UI tests** / **Regression** (suite folder, `playwright.config.ts`, fixtures file, page-object folder, login helper or `storageState`, run command, run report path). Without it the commands read `playwright.config.*`, `package.json` and `AGENTS.md`.
- [ ] Add a JSON reporter next to the existing ones (`--reporter=json,html` or `PLAYWRIGHT_JSON_OUTPUT_NAME`), so `/qa triage` can read every run.
- [ ] `/qa preflight` shows no **missing** rows.
- [ ] Record the baseline from the last normal week: failures fixed, hours spent, how many fixes needed rework.

## Daily loop

1. `/qa preflight` when many tests fail at once.
2. `/qa triage` on the latest run report.
3. `/qa rerun group <n> yes` on the top group.
4. `/qa fix group <n>` → read the preview (type, evidence, snapshot line, impact) → `yes` or `edit …`.
5. Re-run the affected specs (the fix does this) → `/qa triage` again.
6. New screen or module: `/qa <KEY> ui` (or `from-recording` with a pasted recording), `/qa <KEY> api` for endpoints, `/qa <KEY> csv` to export test cases.
7. End of day: `/qa report yes`.

## Measure

| Measure                                                                          | Where it comes from                                                                    | Target               |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------- |
| Time to fix one failure group                                                    | the tester's notes, before vs with the kit                                             | lower                |
| Tests recovered per fix                                                          | `/qa report` before → after table                                                      | higher               |
| Tokens per fix                                                                   | `node <ai-kit>/hooks/token-usage-summarize.mjs` (tool's own usage view for sub-agents) | lower                |
| Fixes accepted without rework                                                    | count                                                                                  | high                 |
| **Wrong fixes** — a real bug hidden, an assertion weakened, a flaky test patched | review every fix                                                                       | **0**                |
| Questions the agent asked per fix                                                | count                                                                                  | low                  |
| New tests written per day (new module)                                           | count, plus review comments on them                                                    | higher, same quality |

## Report back (end of week)

- Numbers from the table above.
- The three most useful moments and the three worst.
- Any failure type the kit labelled wrong (copy the triage row and the real cause).
- Any locator it picked that broke again.

Changes to the kit come only from this evidence.
