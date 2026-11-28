---
mode: 'agent'
description: Plan, code, and tests for one ticket, with a yes before every write. Each step runs as a sub-agent with its own context.
---

# Ticket - {{REPO_NAME}}

One command for a whole ticket: **plan -> code -> tests**, with a stop for **yes** before every write. Then `/check` and `/ship`.

Input: a pasted headline + description, or a ticket key. Plain words work too ("work on ATS-123").

## How each step runs

| Tool | Each step runs as |
|---|---|
| Claude Code (CLI, or the VS Code / JetBrains extension) | A sub-agent from `.claude/agents/` |
| Cursor | A sub-agent from `.cursor/agents/` |
| Copilot (VS Code agent mode) | A custom agent from `.github/agents/`, started as a sub-agent |
| A tool or version without sub-agents | The same step file here. At each stop, offer: "Start a new chat and type `/ticket <KEY> continue`." The files below carry the state |

Each sub-agent has its own context; only its short return comes back here. Call the agent **by name** (`planner`, `coder`, …). If the call fails or the tool has no sub-agents, use the fallback row - do not stop.

**This chat keeps only the returns (≤ 10 lines each) and the user's replies.** Never paste a sub-agent's full work here. Never read the step files yourself when a sub-agent can.

## Hand-off files (state lives here, not in chat)

| File | Written by |
|---|---|
| `docs/reports/<TICKET>-ticket.md` | this chat (step 0) |
| `docs/reports/<TICKET>-plan.md` | planner |
| `docs/reports/<TICKET>-code-preview.md` | coder (preview) |
| `docs/reports/<TICKET>-changes.md` | coder (apply) |
| `docs/reports/<TICKET>-<tester>-preview.md` | each tester (preview) |

`/ticket <KEY> continue` resumes at the first step whose file is missing.

## Steps

0. **Ticket text** - a pasted ticket: save it as `docs/reports/<TICKET>-ticket.md`. A key only: fetch it here once - `node tools/ai-kit/fetch-jira-issue.mjs <KEY>` (REST), or the Jira MCP read tool when `JIRA_TRANSPORT` is `mcp` - and save the result to that file. Pass the file path to the agent. Sub-agents may not have MCP tools, so they never fetch it themselves. Fetch fails -> print the error and ask for a paste.
1. **Plan** - run `planner` with the ticket file. Print its return.
   - `Blocked` -> print the one question and **stop**. After the answer, run `planner` again with the answer.
   - **STOP 1:** `Reply: yes · yes all · edit … · stop`. `edit` -> run `planner` again with it. (`skip` is not offered - there is no code without a plan.)
   - **`yes all`** = approve the plan, the code preview, and the test preview in one reply. Steps 2-5 then run without stopping: each preview file is still written, its return is still printed, and step 6 still runs the tests. Nothing is committed or pushed. Any Blocked return, missing file, or `N/A` stops the run and asks. Offer `yes all` only when the plan has ≤ 3 files.
2. **Code preview** - run `coder` with `mode: preview`. Print its return and the path of the preview file.
   - **STOP 2** (skipped after `yes all`): `Reply: yes · skip · edit … · stop`. `skip` = no code change; go to step 4. `edit` = change the preview (or edit `docs/reports/<TICKET>-code-preview.md`), then run `coder` preview again.
3. **Code apply** - after yes, run `coder` with `mode: apply`. Print its return.
4. **Test preview** - read `Layers touched` from the plan return or `-changes.md`. Start the matching testers **at the same time** (parallel), each with `mode: preview`:
   - hooks / utils -> `unit-tester`
   - component / provider -> `integration-tester`
   - user flow and the repo already has an e2e runner -> `e2e-tester`
   - none -> skip to step 6
   - **STOP 3** (skipped after `yes all`): one combined table (tester · files · cases). `Reply: yes · skip <tester> · edit … · stop`. `skip` alone = no tests; go to step 7.
5. **Test apply** - after yes, run the approved testers with `mode: apply` (parallel).
6. **Run tests** - run `node .cursor/scripts/run-tests.mjs --files <new test paths>` in the terminal (no model reasoning needed). Print only Result, Exit, and failing test names.
   - Fail -> `Reply: retry · address · skip · stop`. `retry` = run the same script again (after the user fixed setup, e.g. `yarn install`). `address` = look at the failure: at most **2** fix attempts (via `coder` or the tester, preview -> yes), then stop and show it. `skip` = go on to step 7 with the failure recorded.
7. Print `Next: /check`.

## Review comments (`/ticket <KEY> review`)

After the PR is open and reviewers (people or Copilot) have commented. Plain words work too: "fix the review comments".

1. **Fetch** - `node .cursor/scripts/run-pr-comments.mjs` (or `/ship comments`; no model). It writes `docs/reports/<TICKET>-review-comments.md` with the **open** comments only (resolved and outdated ones are counted, not listed).
2. **Preview** - run `coder` with `mode: review`. Print its return.
   - **STOP:** `Reply: yes · edit … · skip <n> · stop`.
3. **Apply** - after yes, run `coder` with `mode: apply` on the review preview.
4. **Check** - print `Next: /check yes`, then `/ship yes` pushes to the same PR.

The kit never posts replies or resolves comments; the preview gives a suggested reply for each one, and you post it.

## Reply words (same at every stop)

| Word | Means |
|---|---|
| `yes` | Approve this step and go on |
| `yes all` | Approve the rest in one reply (plan stop only, ≤ 3 files) |
| `skip` · `skip <part>` | Skip this step, or one part of it (`skip integration`) |
| `edit <what>` | Change the plan, preview, or tests - "edit remove src/x.ts" |
| `retry` | Run the last failed script again (no model turn) |
| `address` | Look at the failure, preview a fix, wait for yes |
| `stop` | End here. Files stay. `/ticket <KEY> continue` resumes |

**Every stop ends with one `Reply:` line** listing only the words that apply there.

## Rules

- A step never starts before its stop got **yes** (or the plan got **yes all**). No answer = wait.
- Only `coder` edits source. Testers write test files only. Nobody edits `AGENTS.md` (that is `/update-context`).
- Do not run lint, review, commit, push, or PR here. That is `/check` and `/ship` (scripts, no model).
- Two or more repos -> stop and say `/cross-repo-ticket`. Architecture -> `/create-sdr` first.
- Rules 0.A-0.H apply. Open `docs/command-rules.md` only if a rule here is unclear. Every number comes from a script.

## Tokens

The hooks log tokens automatically. Do not print a token table. `/final-report` (or `/qa report`) shows the totals.