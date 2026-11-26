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
| `/qa <KEY> regression` | `regression-writer` adds one critical-path spec in the shared Playwright regression repo - same as `/generate-regression` | yes |
| `/qa affected` | Script picks the **existing** tests that cover the changed files -> preview -> `yes` runs them. `full` = whole suite; `api` / `ui` = that area. Writes nothing | **no** |
| `/qa cd` | Script lists post-deploy suites (smoke, subsystem, acceptance, sanity, post-deploy scripts; Playwright suites only by name) and CI files | **no** |
| `/qa cd <test-env-url> [suite] yes` | Script runs the default suites (or the named one) against that environment. Production is always refused | **no** |
| `/qa cd stage` | Script prints a pipeline-stage preview for the CI file already in this repo | **no** |
| `/qa report` · `/qa report yes` | Script builds the QA report · `yes` writes the PDF | **no** |

The script rows are run by the hook before any model turn. Plain words work too ("only API testing for ATS-123" -> `/qa ATS-123 api`); confirm the mapping in one line first.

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

## Reply words (same at every stop)

| Word | Means |
|---|---|
| `yes` | Approve this step and go on |
| `yes all` | Approve the rest in one reply (plan stop only, ≤ 3 files) |
| `skip` · `skip <part>` | Skip this step, or one part of it (`skip integration`) |
| `edit <what>` | Change the plan, preview, or tests - "edit remove src/x.ts" |
| `retry` | Run the last failed script again (no model turn) |
| `address` | Look at the failure, preview a fix, wait for yes |
| `stop` | End here. Files stay. `/qa <KEY> continue` resumes |

**Every stop ends with one `Reply:` line** listing only the words that apply there.

## Rules

- Use only the runners already in this repo. A missing runner is **N/A with evidence**, never a new framework. Do not install anything.
- Testers never edit product code. A failing test stays failing and goes in the report.
- Pass / fail, test selection, and the report come from scripts, not from the model.
- Base URLs, tokens, and test users stay in env. Never production.
- Rules 0.A-0.H apply. Open `docs/command-rules.md` or `docs/testing/cd-testing.md` only if a rule here is unclear.

## Tokens

The hooks log tokens automatically. Do not print a token table. `/final-report` (or `/qa report`) shows the totals.