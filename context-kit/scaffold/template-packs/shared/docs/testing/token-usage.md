# Per-command token usage — {{REPO_NAME}}

**Goal:** attribute Cursor agent **parent-turn** tokens to the slash command that started the turn, then put **numbers inside the Benchmark table** (same pattern as the activity kit).

## How it works (Cursor)

| Step | Mechanism |
|------|-----------|
| 1. User runs `/generate-code` (etc.) | `beforeSubmitPrompt` hook stamps `.cursor/token-usage/current.json` |
| 1b. Bare `/quality-gate` | Same hook **blocks** the Agent (`continue: false`) and shows the terminal script — **no model call / no history tax** |
| 2. Agent turn ends | `stop` hook appends a row to `.cursor/token-usage/log.jsonl` (+ `last-turn.json`) |
| 3. Tokens present on the payload | Row includes `input_tokens`, `output_tokens`, `cache_*`, `total_tokens` |
| 4. Benchmark | Agent **must** run `token-usage-summarize.mjs --latest` and **paste the two numbers into the Benchmark table** |

Config (scaffolded):

- [`.cursor/hooks.json`](../../.cursor/hooks.json)
- [`.cursor/hooks/token-usage-*.mjs`](../../.cursor/hooks/)

## Hard rules (same as quality reports)

1. **Never invent tokens.** Only paste what summarize prints.
2. **Parent turn only.** Subagent / Task tokens are usually **not** in the stop payload. Do not guess them.
3. **One command may span many turns.** Summarize sums turns stamped with that command.
4. **Claude / Copilot:** no project hooks here. Fill Tokens only if that host showed a real count (e.g. Claude `/usage`); otherwise omit.
5. **No blocked follow-up banners.** Do not use `TOKEN_USAGE_REPORT` / “Submission blocked by hook” for Benchmark — numbers go **in the table**.

## Benchmark (end of every command)

```
| Tokens (input)        | <n> |
| Tokens (output)       | <n> |
| Tokens (this command) | <n> |
```

```powershell
node .cursor/hooks/token-usage-summarize.mjs --command /<name> --latest
```

Run that in Shell, then paste the three lines **into** the Benchmark. **Do not** put chat total in Benchmark — that belongs in `/final-report` only (`node .cursor/hooks/token-usage-summarize.mjs`). Never write `—` or `pending`. If the log is empty, omit all Tokens rows.

## `/final-report` roll-up

```powershell
node .cursor/hooks/token-usage-summarize.mjs
```

Paste the printed table under **Metrics → Token usage by command**. Only include commands that have token fields.

## Limits

| Limitation | Implication |
|------------|-------------|
| Slash commands are not billable units | Attribution = last stamped `/command` until the next stamp |
| This turn’s stop runs **after** Benchmark | Summarize uses the **latest completed** log row (fallback: last measured turn). Next command’s Benchmark will include this turn. |
| Hook payload may omit tokens (CLI / older builds) | Log still records the turn; Benchmark omits Tokens if no measured rows |
| Subagents excluded from parent stop | Enterprise teams needing full spend → Admin usage-events API (offline), not this log |

## Enable / verify

1. Scaffold includes `.cursor/hooks.json` (re-run `/setup-context` or scaffold apply if missing).
2. Cursor → **Settings → Hooks** — confirm project hooks load.
3. Run any `/command`, then check `.cursor/token-usage/log.jsonl`.
4. `node .cursor/hooks/token-usage-summarize.mjs --command /<name> --latest` → paste into Benchmark.
