# Per-command token usage

**Goal:** attribute agent **parent-turn** tokens to the slash command that started the turn, then show the totals in `/qa report`. Commands do **not** print a token table each turn (saves a tool call and a turn).

## By host (what works today)

| Host                                        | Auto log?             | How it works                                                                                              |
| ------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------- |
| **Cursor**                                  | **Yes**               | `.cursor/hooks.json` → stamp + stop → `.cursor/token-usage/log.jsonl` (tokens on stop payload)            |
| **Claude Code**                             | **Yes (best-effort)** | `.claude/settings.json` hooks → same log; tokens from payload **or** `transcript_path` JSONL              |
| **GitHub Copilot** (VS Code Agent, Preview) | **Yes (best-effort)** | `.github/hooks/token-usage.json` → same log; tokens from `chatSessions` `promptTokens`/`completionTokens` |

All three use the **same** log and summarize script:

```powershell
node <ai-kit>/hooks/token-usage-summarize.mjs --command /<name> --latest
```

**Limits**

- Claude/Copilot Stop hooks often **do not** include native `input_tokens` yet (upstream feature requests). The kit parses the session transcript when needed — may lag or miss some internal calls.
- Copilot Agent hooks are **Preview** in VS Code; enable workspace hooks if your org allows them.
- If `.claude/settings.json` already has other project settings, **merge** the `hooks` block instead of blind overwrite.
- Never invent tokens. If the log has no measured row → omit Tokens rows.

## How it works (Cursor)

| Step                             | Mechanism                                                                                                             |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1. User runs `/qa <KEY>` (etc.)  | `beforeSubmitPrompt` hook stamps `.cursor/token-usage/current.json`                                                   |
| 1b. Bare `/check`                | Same hook **blocks** the Agent (`continue: false`) and shows the terminal script — **no model call / no history tax** |
| 2. Agent turn ends               | `stop` hook appends a row to `.cursor/token-usage/log.jsonl` (+ `last-turn.json`)                                     |
| 3. Tokens present on the payload | Row includes `input_tokens`, `output_tokens`, `cache_*`, `total_tokens`                                               |
| 4. Report                        | `/qa report` runs `token-usage-summarize.mjs` for totals (no per-command table)                                       |

## How it works (Claude Code / Copilot)

| Step                            | Mechanism                                                                               |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| 1. User submits a slash command | `UserPromptSubmit` → `token-usage-host-prompt.mjs` stamps `current.json`                |
| 1b. Bare `/check`               | Same hook **blocks** (`decision: block`) and shows the terminal script                  |
| 2. Turn ends                    | `Stop` → `token-usage-host-stop.mjs` appends a log row                                  |
| 3. Tokens                       | From hook payload if present; else sum `usage` objects in `transcript_path` since stamp |
| 4. Report                       | Same as Cursor                                                                          |

Config (optional; the installer prints it with `node install.mjs --with-hooks`, templates in `<ai-kit>/templates/`):

- `~/.cursor/hooks.json` → `<ai-kit>/hooks/token-usage-*.mjs`
- `~/.claude/settings.json` (Claude Code hooks)
- `<repo>/.github/hooks/token-usage.json` (VS Code Copilot Agent hooks, per repo)

## Hard rules (same as quality reports)

1. **Never invent tokens.** Only paste what summarize prints (or a host-shown count if the log is empty).
2. **Parent turn only.** Subagent / Task tokens are usually incomplete. Do not guess them.
3. **One command may span many turns.** Summarize sums turns stamped with that command.
4. **Shared log.** Cursor, Claude, and Copilot all append to `.cursor/token-usage/log.jsonl` so `/qa report` can roll up any host.
5. **No blocked follow-up banners** for token numbers.

## Checking one command (on demand)

```powershell
node <ai-kit>/hooks/token-usage-summarize.mjs --command /<name> --latest
```

Run it in the terminal when you want one command's numbers. `/qa report` runs it without `--latest` for the chat total. Never invent numbers; if the log is empty there are no rows.

### Optional cache rows — read these before assuming the kit is "too expensive"

When the host reports `cache_read_tokens` / `cache_write_tokens` (Cursor, Claude Code — not Copilot), `--latest` prints extra rows:

```
| Tokens (cache read)      | <n> |
| Tokens (cache write)     | <n> |
| — of which never cached  | <n> |
```

**Confirmed** (Cursor community forum, corroborated independently by a third-party CLI's reverse-engineering of the same stop-hook payload — not an assumption): Cursor's own `input_tokens` is **inclusive** of `cache_read_tokens` + `cache_write_tokens`. This is the _opposite_ of Anthropic's raw API (which reports only the tokens after the last cache breakpoint, excluding cache). So for Cursor's logged numbers: `never cached = input − cache_read − cache_write`, clamped at zero — that's the only portion billed at full fresh price.

Also confirmed (Anthropic's public pricing, checked directly): a cache **read** costs ~10% of the base input price (a 90% discount) on most Claude models; a cache **write** costs _more_ than a fresh token the first time (125%–200%) and only pays off once it's read back.

Real measured example on this kit (`/qa <KEY>`, 3 turns, one ticket):

```
Input (incl. cache): 1,304,428  |  cache read: 1,218,351  |  cache write: 86,031  |  never cached: 46
```

**Only 46 of 1,304,428 "input" tokens across the whole flow were ever billed at full fresh price.** At Claude Sonnet 5 rates ($2/$10/$0.20/$2.50 per MTok for input/output/cache-read/cache-write), that flow's real effective cost is **~$0.71** — not what "1.3 million input tokens" sounds like. `AGENTS.md`, `<ai-kit>/docs/command-rules.md`, and the command file are the **same bytes every turn in the same chat** — exactly what prompt caching is built for. A raw prompt with no repeated structure across turns gets far less of this discount. This is the kit's real token argument: not "fewer tokens sent," but "the overwhelming majority of what's sent is cache-priced, not fresh." It does not make it free — cache **writes** cost more than a miss, and a brand-new chat still pays full price for its first unique content.

## `/qa report` roll-up

```powershell
node <ai-kit>/hooks/token-usage-summarize.mjs
```

Paste the printed table under **Metrics → Token usage by command**. Only include commands that have token fields.

## Saving tokens without losing anything

| Habit                                                                                          | Why                                                                   |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| New chat per ticket and after the scope is saved (`/qa <KEY>` resumes from it)                 | Every model turn re-sends the whole chat                              |
| Slash commands or exact phrases for scripts                                                    | The hook answers with 0 tokens                                        |
| Hooks on (Copilot agent hooks Preview; Claude Code trusted folder)                             | Otherwise scripts go through the model                                |
| `rest`, not MCP                                                                                | MCP tool lists ride on every prompt                                   |
| Medium model for the testers, strongest for `qa-scope` (approved models only)                  | Same quality on fixed-scope steps, lower cost                         |
| `AGENTS.md` unchanged during the day                                                           | Stable prompt start → cache hits                                      |
| `[CONFIRM]` filled, `AGENTS.md` / `qa-context.md` short                                        | Fewer searches and questions; smaller every-prompt context            |
| Generated folders excluded (`.cursorignore`, Claude `Read` denies; Copilot: content exclusion) | Not indexed or attached. `test-results/` stays readable for `/qa fix` |
| Exact test / file named; `/qa triage` instead of pasted logs; fix by group                     | Less searching, cleaned evidence, one context for many tests          |

**Optional, Copilot only.** If VS Code reads `AGENTS.md` for your team (AGENTS.md support turned on in Copilot Chat settings), `.github/copilot-instructions.md` repeats the same rules on every prompt. You may shorten it to a pointer — "Rules: see AGENTS.md" plus the Copilot-only section — to save about 1,000 tokens per prompt. Do **not** do this where that setting is off: Copilot would lose the rules.

## Limits

| Limitation                                        | Implication                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Slash commands are not billable units             | Attribution = last stamped `/command` until the next stamp                           |
| This turn’s stop runs **after** the reply         | Summarize uses the **latest completed** log row (fallback: last measured turn).      |
| Hook payload may omit tokens (CLI / older builds) | Log still records the turn; summarize omits Tokens if no measured rows               |
| Subagents excluded from parent stop               | Enterprise teams needing full spend → Admin usage-events API (offline), not this log |

## Enable / verify

### Cursor

1. Merge the Cursor hook JSON that `node install.mjs --with-hooks` prints into `~/.cursor/hooks.json`.
2. Cursor → **Settings → Hooks** — confirm project hooks load.
3. Run any `/command`, then check `.cursor/token-usage/log.jsonl`.
4. `node <ai-kit>/hooks/token-usage-summarize.mjs --command /<name> --latest` (on demand).

### Claude Code

1. Confirm `.claude/settings.json` includes the kit `hooks` block (merge if you already have settings).
2. Run a slash command in Claude Code → check `log.jsonl` for `source: claude-or-copilot-hook-stop`.
3. Same summarize command as Cursor.

### Copilot (VS Code Agent, Preview)

1. Confirm `.github/hooks/token-usage.json` is present.
2. VS Code: enable Agent hooks for the workspace if prompted / allowed by org policy.
3. **Token source (primary):** `workspaceStorage/<ws>/chatSessions/<sessionId>.jsonl` → `promptTokens` / `completionTokens`. **`summarize --latest` reads this live** (before Stop appends `log.jsonl`). Stop still appends `token_source: copilot-chat-session` for `/qa report`.
4. **Optional fallback:** Agent Debug file logging (often only `session_start` unless reloaded):
   ```json
   {
     "github.copilot.chat.agentDebugLog.fileLogging.enabled": true
   }
   ```
   After enabling: **Developer: Reload Window**, then a **new** chat. `debug-logs/<session>/main.jsonl` only helps when `llm_request` events appear.
5. Same summarize command as Cursor.

If summarize shows tokens omitted, re-run the slash command so Stop can read `chatSessions` — still **do not invent** token numbers.
