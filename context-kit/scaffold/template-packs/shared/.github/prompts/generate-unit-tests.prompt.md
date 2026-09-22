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
| Production files to **Read** | **≤ 5** (only from diff/test-scope) |
| Sibling test files to Read (for pattern) | **≤ 2** |
| Do **not** re-read | Whole `command-rules.md` / Jira / Confluence / whole `src/` - **except** always print **Benchmark** at the end (footer below) |
| Do **not** re-explore | Broad codebase search "for ideas" |
| Pass/fail | **Terminal only** - never invent |

**Allowed inputs (in order):**

1. `docs/reports/<TICKET>-test-scope.md` if present (preferred)
2. Else `git diff --name-only {{PR_BASE}}...HEAD` -> filter hooks/utils/pure functions only
3. `docs/reports/<TICKET>-plan.md` **Files to change** row (paths only)
4. Root `AGENTS.md` - only if needed for test import / runner name (skim)

If **no** unit-testable paths -> say what you checked -> **stop**. Do not invent tests.

## Turns

### Turn 1 - Preview (chat only)

Print only:

| Section | Content |
|---------|---------|
| Will apply | test file path · target unit path · assertions (≤ 5 bullets total) |
| Will skip | path · why |
| Reads this turn | exact file list (must be ≤ 7) |

Print **Benchmark** (footer) → **Stop.** Wait for `yes`.

### Turn 2 - Apply

Write **only** Will apply test files. No `src/` patches to go green.

### Turn 3 - Run tests (hook blocks the model)

Do **not** auto-run. A prompt that is only `/generate-unit-tests run` (or `run tests` / `execute`) is **blocked** by `.cursor/hooks/token-usage-before-prompt.mjs` before the model starts. The hook tells the user to run:

```powershell
node .cursor/scripts/run-tests.mjs --files <new-test-paths...>
```

`/generate-unit-tests` with no `run` still starts this command (preview and write). `/generate-unit-tests run yes` runs `run-tests.mjs` in the hook. `/generate-unit-tests address` reaches the Agent only to look at a failure.

After output: exit code = result. Fill [quality-report.md](../../docs/testing/quality-report.md) from that paste only.

`Next: /generate-integration-tests` (if components changed) else `/quality-gate`.

## Do not

- Open files outside the Reads list from Turn 1
- Duplicate assertions already next to the same unit
- Paste or re-summarize the whole ticket
- Mix integration/e2e into this command

## End every turn (required)

Print **Benchmark** last - always (rule **0.H**). Even on preview/stop turns.

```
## Benchmark - /generate-unit-tests
| Metric | Value |
|--------|-------|
| Files read | |
| Files changed | |
| Searches run | |
| Tests generated | |
| Started | yyyy-MM-dd HH:mm:ss |
| Ended | yyyy-MM-dd HH:mm:ss |
| Duration | Xm Ys (e.g. 0m 12s — never <1m) |
| Model / mode | <from summarize / picker — never Agent> |
| Tokens (input) | <n from summarize --latest> |
| Tokens (output) | <n from summarize --latest> |
| Tokens (this command) | <n from summarize --latest> |
```

Before Tokens rows: run `node .cursor/hooks/token-usage-summarize.mjs --command /<this-command> --latest` in Shell. Paste Model (if printed) + Tokens (input/output/this command). Duration must be exact `Xm Ys` (never `<1m`). Model must be the real id/picker name (never `Agent`). No chat total in Benchmark. See [docs/command-rules.md](../../docs/command-rules.md) → Benchmark block.
