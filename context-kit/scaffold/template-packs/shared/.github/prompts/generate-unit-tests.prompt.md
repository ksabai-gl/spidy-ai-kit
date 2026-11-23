---
mode: 'agent'
description: 'Unit tests; offer run-tests script; confirm before agent run.'
---

# Generate unit tests - {{REPO_NAME}}

**Unit tests only** - hooks, utils, pure functions. **Not** UI trees. **Not** e2e.

Import: **{{TEST_IMPORT}}**. Run: `{{UNIT_TEST_CMD}}`

**HARD GATE:** Preview -> **stop** -> write only after `yes / apply / go`.

## Token budget (hard - do not ignore)

Your last turns showed ~150k-370k **input** mostly from **chat history + over-reading**. Follow this every run:

| Rule | Limit |
|------|------:|
| Production files to **Read** | **≤ 5** (only from the allowed inputs below) |
| Sibling test files to Read (for pattern) | **≤ 2** |
| Do **not** re-read | Whole `command-rules.md` / Jira / Confluence / whole `src/` - **except** always print **Benchmark** at the end (footer below) |
| Do **not** re-explore | Broad codebase search "for ideas" |
| Pass/fail | **Terminal only** - never invent |

**Allowed inputs (union):**

Collect every path below, then keep hooks, utils, and pure functions only. A file does not need a commit.

1. Uncommitted and untracked: `git diff --name-only`, `git diff --name-only --cached`, and `git status --short`
2. Commits on the branch: `git diff --name-only {{PR_BASE}}...HEAD`
3. `docs/reports/<TICKET>-plan.md` **Files** column
4. `docs/reports/<TICKET>-test-scope.md` if that file exists

Root `AGENTS.md` only for the test import or runner name.

If none of those paths are unit-testable, say what you checked, print **Next**, and stop. Do not invent tests.

## Turns

### Turn 1 - Preview (chat only)

Print only this table. Show each test file once. Leave the File cell empty on the rows under it. One case per row, at most 5. When the file changes, write the new path once. Do not paste test code, snippets, or the function body.

| File | Case |
|---|---|
| test path | first case |
| | next case |

Reply yes to write the unit test.
Next: /quality-gate

Use `Next: /generate-integration-tests` when a component or provider changed. `yes` writes the test. Next is the step after that.

Print **Benchmark** (footer) → **Stop.** Wait for `yes`.

### Turn 2 - Apply

Write **only** Will apply test files. No `src/` patches to go green.

After the write, print these lines. Do not paste the test code. Every finished reply ends with Next, including after yes.

```
Run:
node .cursor/scripts/run-tests.mjs --files <each new test path>

Next: /quality-gate
```

### Turn 3 - Run tests (hook blocks the model)

Do **not** auto-run. A prompt that is only `/generate-unit-tests run` (or `run tests` / `execute`) is **blocked** by `.cursor/hooks/token-usage-before-prompt.mjs` before the model starts. The hook tells the user to run:

```powershell
node .cursor/scripts/run-tests.mjs --files <new-test-paths...>
```

`/generate-unit-tests` with no `run` still starts this command (preview and write). `/generate-unit-tests run yes` runs `run-tests.mjs` in the hook. `/generate-unit-tests address` reaches the Agent only to look at a failure. Read `.cursor/last-run/tests.json`. Do not re-run the script.

After output: exit code = result. Fill [quality-report.md](../../docs/testing/quality-report.md) from that paste only.

Print the same **Run** and **Next** lines again after a real test run. Use `Next: /quality-gate` when this change has no component or provider.

## Do not

- Open files outside the Reads list from Turn 1
- Duplicate assertions already next to the same unit
- Paste or re-summarize the whole ticket
- Mix integration/e2e into this command

## End every turn (required)

Print **Benchmark** last - always (rule **0.H**). Even on preview/stop turns.

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /generate-unit-tests --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers.
