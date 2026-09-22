# Test / ticket quality report

Fill this at the end of `/generate-unit-tests`, `/generate-integration-tests`, `/generate-e2e-tests`, and roll the same numbers into `/final-report`.

This report is **shared with other people**. Only **this run’s actual results**.

## Hard rules

1. **No fake data** — no sample charts, no placeholder `%`, no invented pass counts, no guessed tokens, no dummy file names copied into the output.
2. **Omit what you did not measure.** Tokens: only from `.cursor/token-usage/log.jsonl` (Cursor hooks) or a count the host UI showed — see [token-usage.md](./token-usage.md). Same for wall-clock if you did not time it. Do not write “Not reported” as a fake metric.
3. **Every number needs a source** — paste the **terminal** command and quote the runner/coverage line (prefer `node .cursor/scripts/run-tests.mjs` / `run-quality-gate.mjs`).
4. **Charts only from the tables below.** If you have no runner output, omit Charts entirely. Never copy an example pie/bar into the shared file.
5. **Save a shareable file** — write the filled report to `docs/reports/<TICKET>-<command>-YYYY-MM-DD.md` so others can open it in git, Slack, or a PR. Markdown only. PDF = print that file if someone wants PDF.
6. **Final report includes code review** — `/final-report` runs after `/code-review`. Copy the review verdict and `file:line` findings. Do not paste `final-code-review-checklist.md`. If review was not run, omit the Code review section.

---

# {Unit | Integration | E2e | Final} report — {TICKET}

Date (ISO):  
Repo:  
Command:  
Branch:

## Summary

What ran, what was in scope, what actually happened (from git + test output).

## Scope

- Production files measured:
- Test files added/updated:

## Metrics

Include **only** rows with a real value from this run. Delete any row you did not measure.

| Metric | Value | Source (command or output line) |
|--------|-------|---------------------------------|
| Test runner duration | | yarn/vitest/playwright elapsed line |
| Tests run | | vitest/playwright summary (passed / failed / skipped) |
| Tests written or updated | | git diff |
| First-run pass rate | | first run this command |
| Accuracy | | (passed + prod-failures kept) ÷ tests run |
| Coverage gate | | coverage table vs repo >85% stmts |
| Lint | | eslint command + exit |
| Quality | | Sonar or static notes from this review |
| Production patched by this command? | | git diff |
| Tokens | | `token-usage-summarize --latest` — paste input / output / this command only — omit if unmeasured |

Do **not** invent token usage. Prefer `node .cursor/hooks/token-usage-summarize.mjs --command /<this-command> --latest` and put **input**, **output**, and **this command** into the Benchmark. **Chat total** belongs in `/final-report` only (`node .cursor/hooks/token-usage-summarize.mjs`). No Usage URL in the table.

## Charts

Add **only** after Metrics/Coverage are filled from this run. Use those exact numbers. Omit this section if you have no counts.

- Pie: Passed / Failed / Skipped from the Tests run row.
- Bar: one bar per real scoped file, statements % from coverage output.

## Coverage

Omit this section if coverage was not run. Otherwise one row per file from the coverage tool:

| File | Stmts | Branch | Funcs | Lines | Gate (>85% stmts) |
|------|-------|--------|-------|-------|-------------------|

## Failures vs production (do not fix `src/` here)

If none: **None — all new tests passed.**

Otherwise:

| Test | File:line | Expected | Actual | Owner |
|------|-----------|----------|--------|-------|

## Lint

- Command actually run:
- Result (exit code / summary):

## Quality notes

Only what you checked: `'test-utils'` / MSW / sibling style, skips, flakes.

## Commands used

Paste the exact commands from this session.

## Verdict

- [ ] Every number in this file came from this run
- [ ] Unmeasured metrics omitted (including tokens if log/UI had no count)
- [ ] No sample/dummy charts
- [ ] Failures vs production listed (not patched away)
- [ ] Saved under `docs/reports/` for sharing
