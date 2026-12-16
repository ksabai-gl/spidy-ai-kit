---
description: All testing for a ticket â€” UI/e2e, API, regression, CD â€” plus triage, fix, defects and RCA. Scripts first, model only for judgement.
---

# QA

## Script first

1. `node <ai-kit>/scripts/run-context.mjs` â€” read the context pack (repo kind, rule files, AGENTS.md path, runner, changed files, helpers, env names, prod guard). **Do not re-read files it already summarised.** Missing prerequisite (no baseURL, env names missing, production URL) â†’ report and **stop**; do not explore.
2. Load the rule files the pack names (not a guess) and cite rule ids (`C-`/`U-`/`A-`) in every preview. Generic repo â†’ mark assumptions.
3. Before writing: `node <ai-kit>/scripts/check-rules.mjs --before`. After writing: `--after` must exit 0 â€” you may not say "done" while it fails.

## Model only for

Scope and test-case design Â· writing specs / page objects Â· deciding a failure type Â· wording a fix or a review point. Everything else is a script. Limits: â‰¤ 12 file reads, â‰¤ 400 diff lines, logs head/tail only, one question at a time. Details: `<ai-kit>/docs/hybrid-model.md`.

## Commands

| You type                                                                                                                                               | Runs                                                                                 | Model? |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | ------ |
| `/qa <KEY>` Â· `/qa <KEY> all`                                                                                                                          | scope + cases â†’ testers â†’ run â†’ report                                               | yes    |
| `/qa <KEY> ui` (alias `e2e`) Â· `api`                                                                                                                   | that layer: `ui-tester` / `api-tester`                                               | yes    |
| `/qa <KEY> regression`                                                                                                                                 | `regression-writer`, one critical-path spec                                          | yes    |
| `/qa <KEY> cd`                                                                                                                                         | `ui` + `api` (+ `regression`), then the CD run                                       | yes    |
| `/qa <KEY> csv`                                                                                                                                        | scope + cases, also `docs/reports/<KEY>-test-cases.csv`                              | yes    |
| `/qa affected` Â· `cd` Â· `report` Â· `triage` Â· `rerun` Â· `impact` Â· `preflight` Â· `history` Â· `locators` Â· `coverage` Â· `defects` Â· `context` Â· `rules` | scripts run by the hook, no model (arguments: `<ai-kit>/docs/testing/qa-scripts.md`) | **no** |
| `/qa fix group <n>` Â· `/qa fix <test>` Â· pasted error                                                                                                  | `test-fixer`: type first, test-side fix, re-run                                      | yes    |
| `/qa rca <TC-ID>`                                                                                                                                      | record a product mismatch (UI), see below                                            | yes    |
| `/qa <KEY> ui from-recording` + recording                                                                                                              | `ui-tester`: recording â†’ page objects + spec                                         | yes    |

Plain words map the same way ("only API tests for ATS-123", a pasted error â†’ `/qa fix`, a report file â†’ `/qa triage <file>`); confirm the mapping in one line first.

## Steps (`/qa <KEY> [layers]`)

Each step is a sub-agent with its own context; this chat keeps only the returns (â‰¤ 10 lines).

0. **Ticket** â€” pasted text â†’ save `docs/reports/<TICKET>-ticket.md`. Key only â†’ `node <ai-kit>/scripts/fetch-jira-issue.mjs <KEY>` once (sub-agents never fetch); failure â†’ ask for a paste.
1. **Scope** â€” `qa-scope` writes `docs/reports/<TICKET>-test-scope.md`. **STOP 1:** `Reply: yes Â· yes all Â· edit â€¦ Â· stop`. `yes all` approves scope, cases and previews; the report sign-off still waits.
2. **Preview** â€” one agent per needed layer, in parallel, `mode: preview`: `ui-tester` Â· `api-tester` Â· `regression-writer`. **STOP 2** (skipped after `yes all`): one table (agent Â· files Â· cases Â· rule ids Â· run command).
3. **Apply** â€” approved agents, `mode: apply`. Then `check-rules.mjs --after`.
4. **Run** â€” scripts only: `run-tests.mjs --files <new paths>`, `select-affected-tests.mjs --apply`, `run-cd-tests.mjs --apply --env <test-url>` (never production). Print Result, Exit, failing names. Fail â†’ `Reply: retry Â· address Â· skip Â· stop` (â‰¤ 2 fix attempts, tests only).
5. **Report** â€” `run-qa-report.mjs --ticket <KEY>`. **STOP 3:** `Reply: /qa report yes Â· edit â€¦ Â· stop`.

## Fix (`/qa fix`)

Loop: `/qa preflight` â†’ `/qa triage` â†’ `/qa rerun group 1 yes` â†’ `/qa fix group 1` â†’ `/qa triage`. Input: a group from the last triage, a test, or a pasted error (summarise with triage, never paste a whole report). `test-fixer` decides the type, runs `/qa impact`, writes `docs/reports/qa-fix-<group|test>-preview.md`. Flaky, environment or product-bug types change nothing. **STOP:** `Reply: yes Â· edit â€¦ Â· skip Â· stop`; apply edits only the preview's rows and re-runs with `--retries=0`.

## Defects (API repos) â€” `/qa defects`

Read-only script: lists `known-defects.ts` entries now passing (verify the fix, then remove the entry), stale ones (no matching TC / ticket) and active ones (`rules/generic-api.md` A-3.5, A-9.4). Not an API repo â†’ says so and stops.

## RCA (UI repos) â€” `/qa rca <TC-ID>`

Stage differs from the sheet and the test must fail: run `/qa context`, then record it through the repo's own RCA helper (`recordSettingsProductRca({ testCaseId, expected, actual, defectTag?, notes? })`, output in `stlc-evidence/`) **and** keep the `throw new Error('[Product] <TC-ID>: â€¦ RCA recorded.')` â€” never `test.skip`, never green (`U-` rules, `C-5.2`). Preview â†’ yes â†’ write; `check-rules.mjs --after` must pass. No such helper in the repo â†’ report, do not invent one.

## Rules

- Only runners already in the repo; a missing one is N/A with evidence. Testers never edit product code; a failing test stays failing.
- Pass/fail, selection and the report come from scripts. Env values are never printed. Never production.
- Every stop ends with one `Reply:` line. Triage/fix end with 2â€“4 numbered next choices, recommended first.
- Rules 0.Aâ€“0.H: `<ai-kit>/docs/command-rules.md` (open only if unclear). Tokens: the hooks log them; no token table.

