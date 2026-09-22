---
mode: 'agent'
description: 'Bare /quality-gate blocked by hook; run terminal script. Agent only on run it / done + paste.'
---

# Quality gate - {{REPO_NAME}}

**Separate from `/code-review`.** Real terminal scripts decide pass/fail. Ticket review is `/code-review`.

Follow [validation-gate.md](../../docs/testing/validation-gate.md).

## Token-saving (automatic)

**Bare `/quality-gate`** is blocked by `.cursor/hooks/token-usage-before-prompt.mjs` **before the model runs** (no history tax). The hook tells you to run:

```powershell
node .cursor/scripts/run-quality-gate.mjs --base {{PR_BASE}}
```

| You type | What happens |
|----------|----------------|
| `/quality-gate` | Hook blocks Agent; shows terminal command (~0 model tokens) |
| `/quality-gate run it` | Agent may run (still pays chat history) |
| `/quality-gate done` + paste output | Agent summarizes paste only (still pays history) |

Prefer the IDE terminal. Use Agent only if you need interpretation.

## When Agent is allowed

**Exit codes win.** No essays. Do not invent pass/fail.

1. If output was pasted -> report PASS/FAIL table from paste -> Benchmark -> stop  
2. If user said `run it` -> run the script once -> report -> Benchmark -> stop  
3. **PASS** -> `Next: /code-review`  
4. **FAIL** -> Proposed fixes Preview -> stop (fix only after `yes`; waive only on explicit "continue anyway")

After fixes: tell user to re-run the terminal script (or `/quality-gate run it`).

## Diff scope

Script includes committed + staged + unstaged + untracked vs `{{PR_BASE}}`.

## Scripts - live `package.json`

{{QUALITY_GATE_CHECKLIST}}

## End every turn (required)

```
## Benchmark - /quality-gate
| Metric | Value |
|--------|-------|
| Files read | |
| Files changed | |
| Searches run | |
| Scripts run / pass-fail | hook-blocked / user-terminal / agent-ran + exit |
| Started | yyyy-MM-dd HH:mm:ss |
| Ended | yyyy-MM-dd HH:mm:ss |
| Duration | Xm Ys (e.g. 0m 12s — never <1m) |
| Model / mode | <from summarize / picker — never Agent> |
| Tokens (input) | <n from summarize --latest> |
| Tokens (output) | <n from summarize --latest> |
| Tokens (this command) | <n from summarize --latest> |
```

Before Tokens rows: run `node .cursor/hooks/token-usage-summarize.mjs --command /<this-command> --latest` in Shell. Paste Model (if printed) + Tokens (input/output/this command). Duration must be exact `Xm Ys` (never `<1m`). Model must be the real id/picker name (never `Agent`). No chat total in Benchmark. See [docs/command-rules.md](../../docs/command-rules.md) → Benchmark block.
