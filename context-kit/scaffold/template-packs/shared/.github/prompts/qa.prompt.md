---
mode: 'agent'
description: All testing for a ticket - unit, integration, e2e, UI, API, regression, CD - scoped by one word.
---

# QA - {{REPO_NAME}}

One command for all testing on a ticket. Add a word to choose the scope:

| You type | Runs | Model? |
|---|---|---|
| `/qa <KEY>` or `/qa <KEY> all` | scope + test cases -> the needed testers -> run -> QA report | yes (scope, writing) |
| `/qa <KEY> unit` · `integration` · `e2e` · `ui` · `api` | only that layer | yes (writing) |
| `/qa <KEY> cd` | CD layers: `ui` + `api` (+ `regression` in the shared regression repo), then the CD run below | yes (writing) |
| `/qa <KEY> csv` | Same scope + test cases, and also writes `docs/reports/<KEY>-test-cases.csv` (Test case, Step, Action, Data, Expected result, Priority, Type) for a test-management import | yes |
| `/qa <KEY> regression` | `regression-writer` adds one critical-path spec in the shared Playwright regression repo - same as `/generate-regression` | yes |
| `/qa affected` · `cd` · `report` · `triage` · `rerun` · `impact` · `preflight` · `history` · `locators` · `coverage` | Scripts run by the hook - no model. Details and arguments: [`docs/testing/qa-scripts.md`](../../docs/testing/qa-scripts.md) (read it only if a hook is off) | **no** |
| `/qa fix group <n>` · `/qa fix <test>` · pasted error | `test-fixer` decides the failure type, previews a test-side fix with its impact, applies after yes, re-runs | yes |
| `/qa <KEY> ui from-recording` + pasted Playwright recording | `ui-tester` turns the recording into page objects + a spec, flags weak locators | yes |

The script rows are run by the hook before any model turn. Plain words work too ("only API testing for ATS-123" -> `/qa ATS-123 api`; a pasted Playwright error -> `/qa fix`; a report file -> `/qa triage <file>`; a pasted recording -> `/qa <KEY> ui from-recording`); confirm the mapping in one line first.

## How each step runs

Same as `/ticket`: each step is a sub-agent with its own context - `.claude/agents/` (Claude Code), `.cursor/agents/` (Cursor), `.github/agents/` (Copilot). A tool or version without sub-agents runs the step here and offers a new chat at each stop. This chat keeps only the returns (≤ 10 lines each).

## Steps (`/qa <KEY> [layers]`)

0. **Ticket text** - a pasted ticket: save it as `docs/reports/<TICKET>-ticket.md`. A key only: fetch it here once - `node tools/ai-kit/fetch-jira-issue.mjs <KEY>` (REST), or the Jira MCP read tool when `JIRA_TRANSPORT` is `mcp` - and save the result to that file. Pass the file path to the agent. Sub-agents may not have MCP tools, so they never fetch it themselves. Fetch fails -> print the error and ask for a paste.
1. **Scope** - run `qa-scope` with the ticket file and the layers the user named. It writes `docs/reports/<TICKET>-test-scope.md`. Print its return.
   - **STOP 1 (QA):** `Reply: yes · yes all · edit … · stop`. `edit` = change layers or cases (or edit the scope file), then run `qa-scope` again.
   - **`yes all`** = approve the scope, the test cases, and the test preview in one reply. Steps 2-4 run without stopping; previews are still written and the run still happens. The report sign-off (STOP 3) still waits.
2. **Test preview** - start one agent per **needed** layer, **at the same time**, each with `mode: preview`:
   `unit-tester` · `integration-tester` · `e2e-tester` · `ui-tester` · `api-tester` · `regression-writer` (regression).
   - **STOP 2** (skipped after `yes all`): one combined table (agent · files · cases · run command). `Reply: yes · skip <agent> · edit … · stop`.
3. **Test apply** - after yes, run the approved agents with `mode: apply` (parallel).
4. **Run** - scripts only:
   - Node tests: `node .cursor/scripts/run-tests.mjs --files <new test paths>`
   - Existing tests the change affects: `node .cursor/scripts/select-affected-tests.mjs --apply`
   - UI / API / regression suites print their own run command in the preview - run it in the terminal.
   - `cd` scope: `node .cursor/scripts/run-cd-tests.mjs --apply --env <test-env-url>` (ask for the URL once; never production).
   Print only Result, Exit, and failing test names. Fail -> `Reply: retry · address · skip · stop` (`address`: ≤ 2 fix attempts, tests only - never product code).
5. **Report** - `node .cursor/scripts/run-qa-report.mjs --ticket <KEY>` -> short table. **STOP 3 (QA sign-off):** `Reply: /qa report yes · edit … · stop`.

## Fix failing tests (`/qa fix`)

For keeping an existing suite green. Usual loop: `/qa preflight` (when failures look like setup) -> `/qa triage` -> `/qa rerun group 1 yes` -> `/qa fix group 1` -> `/qa triage` again -> `/qa report yes`.

1. **Input** - `group <n>` (from the last `/qa triage`), a test name or spec path, or a pasted error / trace path. Nothing given and no triage file -> ask for one, or offer `/qa triage`.
2. **Preview** - run `test-fixer` with `mode: preview`. It decides the failure type first, runs `/qa impact` on the files it plans to change, and writes `docs/reports/qa-fix-<group|test>-preview.md`. Print its return.
   - Type **flaky**, **environment**, or **assertion - product bug?** -> nothing is changed. Show why and the menu below.
   - **STOP (fix):** `Reply: yes · edit … · skip · stop`.
3. **Apply** - after yes, run `test-fixer` with `mode: apply`. It edits only the preview's rows and re-runs the failing tests and every affected spec with `--retries=0` (fixed tests also `--repeat-each=3`). Print Result, Exit, failing names.
4. **What next?** - end with the menu (see below).

Fix rules live in the `test-fixer` agent and `docs/testing/playwright-standards.md`: never change an expected value to go green, never hide a failure, real bugs stay failing.

## What next? (triage and fix only)

`/qa triage`, `/qa rerun` and `/qa fix` end with **2-4 numbered choices**, the recommended one first, each with a few words on why. Offer only choices that fit: after a product bug, offer "raise a bug" and "next group", not `/ship`. Typical choices: `/qa rerun group <n> yes` · `/qa fix group <n>` · `/qa triage` (re-rank) · `/qa impact` · `/qa report yes` · `/check yes` · `/ship yes` · `stop`. Nothing runs until the user picks one.

## Reply words (same at every stop)

`yes` go on · `yes all` approve the rest (≤ 3 files) · `skip` / `skip <part>` · `edit <what>` · `retry` re-run the last script · `address` look at a failure · `stop` (`/qa <KEY> continue` resumes).

**Every stop ends with one `Reply:` line** listing only the words that apply there. `/qa triage` and `/qa fix` end with the What next? menu instead.

## Rules

- Use only the runners already in this repo. A missing runner is **N/A with evidence**, never a new framework. Do not install anything.
- Testers never edit product code. A failing test stays failing and goes in the report.
- Pass / fail, test selection, and the report come from scripts, not from the model.
- Base URLs, tokens, and test users stay in env. Never production.
- Rules 0.A-0.H apply. Open `docs/command-rules.md` or `docs/testing/cd-testing.md` only if a rule here is unclear.

## Tokens

The hooks log tokens automatically. Do not print a token table. `/final-report` (or `/qa report`) shows the totals.