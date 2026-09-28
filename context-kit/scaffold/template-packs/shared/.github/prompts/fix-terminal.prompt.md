---
mode: 'agent'
description: 'Bare /fix-terminal prints the last recorded terminal failure. Agent only on address.'
---

# Fix terminal error - {{REPO_NAME}}

Fixes a **failure from the last terminal run** of `run-tests.mjs` or `run-quality-gate.mjs` - without the user re-pasting output, even in a fresh chat. Not a substitute for `/quality-gate` (that decides pass/fail); this command only reads what a prior run already recorded and proposes a fix.

Follow [docs/command-rules.md](../../docs/command-rules.md). Same command in Cursor and Claude.

## Token-saving (automatic)

**Bare `/fix-terminal`** is blocked by `.cursor/hooks/token-usage-before-prompt.mjs` **before the model runs** (no history tax). The hook reads `.cursor/last-run/*.json` - written by `run-tests.mjs` / `run-quality-gate.mjs` on every real run - and prints the failing command, exit code, and output:

```powershell
node .cursor/scripts/run-fix-terminal.mjs
```

| You type | What happens |
|----------|----------------|
| `/fix-terminal` | Hook prints the last recorded failure(s). No model turn |
| `/fix-terminal yes` | Hook re-prints the same file (read-only, safe to repeat). No model turn |
| `/fix-terminal tests` or `/fix-terminal quality-gate` | Scope to one recorded run instead of all failing ones |
| `/fix-terminal address` | Agent reads that context and proposes a fix. Preview, then wait |

If `.cursor/last-run/` has no recorded run, or the last one passed, the script says so - run `/quality-gate` or the test script first.

## When Agent is allowed

**Turn 1 - analyze only.** Read the failing check(s) from `.cursor/last-run/*.json` (the hook already showed them; re-read the file yourself for full, untruncated output if needed). Identify root cause with a cited path - not a guess. Output:

| Check | Command | Exit | Root cause (cite a path) | Proposed fix |
|-------|---------|------|---------------------------|--------------|
| ... | ... | ... | ... | ... |

Then **stop**. Do not edit yet.

**Turn 2 - after the user says yes.** Apply only the approved fix, ticket files only, minimal diff. Then tell the user to re-run the original script (`/quality-gate yes` or the test command) to confirm - that re-run refreshes `.cursor/last-run/`, and `/fix-terminal` reflects the new result if it still fails.

## Don't

- Re-run `run-tests.mjs` / `run-quality-gate.mjs` yourself to "confirm" the failure - trust the recorded exit code; the user re-runs it after your fix
- Invent a failure that is not in `.cursor/last-run/*.json`
- Edit non-ticket files, kit files, or `AGENTS.md` to make a check pass
- Waive a real failure without the user's explicit "continue anyway"

## End every turn (required)

```
## Benchmark - /fix-terminal
| Metric | Value |
|--------|-------|
| Files read | |
| Files changed | |
| Searches run | |
| Scripts run / pass-fail | hook-blocked / user-terminal / agent-ran + exit |
| Started | yyyy-MM-dd HH:mm:ss |
| Ended | yyyy-MM-dd HH:mm:ss |
| Duration | Xm Ys (e.g. 0m 12s - never <1m) |
| Model / mode | <from summarize / picker - never Agent> |
| Tokens (input) | <n from summarize --latest> |
| Tokens (output) | <n from summarize --latest> |
| Tokens (this command) | <n from summarize --latest> |
```

Before Tokens rows: run `node .cursor/hooks/token-usage-summarize.mjs --command /fix-terminal --latest` in Shell. Paste Model (if printed) + Tokens (input/output/this command). Duration must be exact `Xm Ys` (never `<1m`). Model must be the real id/picker name (never `Agent`). No chat total in Benchmark. See [docs/command-rules.md](../../docs/command-rules.md) -> Benchmark block.
