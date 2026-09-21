# Per-command token usage — {{REPO_NAME}}

**Goal:** attribute Cursor agent **parent-turn** tokens to the slash command that started the turn, then report real numbers only.

## How it works (Cursor)

| Step | Mechanism |
|------|-----------|
| 1. User runs `/generate-code` (etc.) | `beforeSubmitPrompt` hook stamps `.cursor/token-usage/current.json` |
| 1b. Bare `/quality-gate` | Same hook **blocks** the Agent (`continue: false`) and shows the terminal script — **no model call / no history tax** |
| 2. Agent turn ends | `stop` hook appends a row to `.cursor/token-usage/log.jsonl` |
| 3. Tokens present on the payload | Row includes `input_tokens`, `output_tokens`, `cache_*`, `total_tokens` |
| 4. Report | Run `node .cursor/hooks/token-usage-summarize.mjs` and copy into **Benchmark** / `/final-report` |

Config (scaffolded):

- [`.cursor/hooks.json`](../../.cursor/hooks.json)
- [`.cursor/hooks/token-usage-*.mjs`](../../.cursor/hooks/)

## Hard rules (same as quality reports)

1. **Never invent tokens.** If the log has no measured rows, **omit** the Tokens lines.
2. **Parent turn only.** Subagent / Task tokens are usually **not** in the stop payload. Do not guess them.
3. **One command may span many turns.** Summarize sums turns stamped with that command.
4. **Claude / Copilot:** no project hooks here. Fill Tokens only if that host showed a real count (e.g. Claude `/usage`); otherwise omit.

## Benchmark (end of every command)

Two token rows when measured:

```
| Tokens (this command) | <n> |
| Tokens (chat total)   | <n> |
```

```powershell
node .cursor/hooks/token-usage-summarize.mjs --command /<name> --latest
```

**This command** = that turn’s log row (`input + output`). **Chat total** = sum of all measured log rows. Do not paste Usage Summary into “this command”.

## `/final-report` roll-up

```powershell
node .cursor/hooks/token-usage-summarize.mjs
```

Paste the printed table under **Metrics → Token usage by command**. Only include commands that have token fields.

## Limits

| Limitation | Implication |
|------------|-------------|
| Slash commands are not billable units | Attribution = last stamped `/command` until the next stamp |
| Hook payload may omit tokens (CLI / older builds) | Log still records the turn; Benchmark omits Tokens |
| Subagents excluded from parent stop | Enterprise teams needing full spend → Admin usage-events API (offline), not this log |
| Windows hook stdout quirks | These hooks are fail-open and only **write files**; they do not rely on Cursor reading follow-up JSON |

## Enable / verify

1. Scaffold includes `.cursor/hooks.json` (re-run `/setup-context` or scaffold apply if missing).
2. Cursor → **Settings → Hooks** — confirm project hooks load.
3. Run any `/command`, then check `.cursor/token-usage/log.jsonl`.
4. `node .cursor/hooks/token-usage-summarize.mjs --json`
