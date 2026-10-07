---
mode: 'agent'
description: 'Integration tests; offer run-tests script; confirm before agent run.'
---

# Generate integration tests - {{REPO_NAME}}

**Integration only** - component + provider + MSW. **Not** unit. **Not** e2e.

Import: **{{TEST_IMPORT}}**. Run: `{{UNIT_TEST_CMD}}`

**HARD GATE:** Preview -> **stop** -> write only after `yes / apply / go`.

## Token budget (hard - do not ignore)

Same-chat history already costs ~100k+ input before you open a file. Keep reads tiny:

| Rule | Limit |
|------|------:|
| Production files to **Read** | **≤ 4** (component/provider under test + 1 seam) |
| Existing integration specs to Read (pattern) | **≤ 2** |
| Do **not** re-read | Whole `command-rules.md` / Jira / Confluence - **except** always print **Benchmark** (footer below) |
| Do **not** crawl | "similar components" across the app |
| Pass/fail | **Terminal only** |

**Allowed inputs (in order):**

1. `docs/reports/<TICKET>-test-scope.md` - Integration rows
2. Else `git diff --name-only {{PR_BASE}}...HEAD` -> components/providers only
3. Plan file paths only
4. Skim `AGENTS.md` only for MSW / test-utils import if unknown

If **no** wired UI/provider in diff -> **stop** (no invented specs).

## Turns

### Turn 1 - Preview

| Section | Content |
|---------|---------|
| Will apply | spec path · component path · MSW seam · ≤ 5 assertion bullets |
| Will skip | path · why |
| Reads this turn | exact file list (≤ 6) |

Print **Benchmark** (footer) → **Stop.** Wait for `yes`.

### Turn 2 - Apply

Write only Will apply specs. Do not patch `src/` to go green.

### Turn 3 - Run tests (hook blocks the model)

Do **not** auto-run. A prompt that is only `/generate-integration-tests run` (or `run tests` / `execute`) is **blocked** by `.cursor/hooks/token-usage-before-prompt.mjs` before the model starts. The hook tells the user to run:

```powershell
node .cursor/scripts/run-tests.mjs --files <new-spec-paths...>
```

`/generate-integration-tests` with no `run` still starts this command (preview and write). `/generate-integration-tests run yes` runs `run-tests.mjs` in the hook. `/generate-integration-tests address` reaches the Agent only to look at a failure.

After output: exit code = result.

`Next: /quality-gate` (or `/generate-e2e-tests` only if this repo has e2e **and** plan said so).

## Do not

- Re-open the whole feature folder
- Add specs for untouched flows "for completeness"
- Re-run full suite when scoped `--files` works
- Treat this command as a second `/analyze-ticket`

## End every turn (required)

Print **Benchmark** last - always (rule **0.H**). Even on preview/stop turns.

```
## Benchmark - /generate-integration-tests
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
