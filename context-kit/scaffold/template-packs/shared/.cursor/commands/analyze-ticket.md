# Analyze ticket â€” {{REPO_NAME}}

Follow [`docs/command-rules.md`](../../docs/command-rules.md) â†’ **Output style** and **Slash command discipline**.

**Two turns.** Turn 1 = reading only. Turn 2 = plan only. Never both in one turn. Never write code.

## Jira fetch — skip when the paste is enough

If the user message already includes a **headline and a description** (acceptance criteria count as the description), that text is the ticket. Fill the Ticket table from it. **Do not call Jira.** Do not call Confluence. Do not re-fetch to confirm the paste.

Fetch Jira only when the message is a key or URL alone, the paste has no description, or one decision needs a comment, acceptance criterion, or link that was **not** in the message. Say which missing fact you are fetching. Sources: `Jira fetched: no (user paste)` when you did not call Jira.

## Integration transport (REST vs MCP)

After `. $HOME\.ai-kit\load-integrations.ps1` (or `source ~/.ai-kit/load-integrations.sh`), read `JIRA_TRANSPORT` and `CONFLUENCE_TRANSPORT` (`rest` | `mcp` | `both`). Full table: [docs/integrations-transport.md](../../docs/integrations-transport.md).

| Transport | Jira fetch | Confluence linked page |
|-----------|------------|------------------------|
| `rest` | Shell: `node tools/ai-kit/fetch-jira-issue.mjs <KEY> [--comments]` — summarize JSON to 2–3 bullets; do not paste raw JSON | `node tools/ai-kit/fetch-confluence-page.mjs <url>` |
| `mcp` | Atlassian MCP (this issue only) | Atlassian MCP (linked page only) |
| `both` | REST script **first**; MCP only if REST fails | Same |

If env is not loaded and transport unknown → ask user to paste, or run setup once. Never commit PATs.

## Turn 1 â€” Reading (chat only, then stop)

Print **exactly these six sections**, tables/bullets only:

### 1. Ticket

| Field | Value |
|---|---|
| Key | e.g. `ATS-123` |
| Type | Bug / Support / Story |
| Headline | one line |
| Description says | 2â€“3 bullets, facts only |
| Feature flag / config | key + source, or `not stated` |

### 2. This repo â€” matching paths

| Concern | File | How it's done today |
|---|------|---------------------|
| ... | `src/...` | one line |

If nothing matches: `none found` â€” one line why.

### 3. Repos

**Verdict:** `this repo enough` / `needs named remotes` / `unsure`

| Repo | Role | Local status | This ticket |
|---|---|---|---|
| {{REPO_NAME}} | this checkout | open | in scope |
| *(named remote only)* | producer / consumer | open / on disk / not cloned | LIMITED |

Only name remotes cited in Jira / AGENTS / package.json. Never invent.

### 4. Sources

| Source | Used? |
|---|---|
| Jira description + AC | user paste (not fetched) / fetched |
| Jira comments | not fetched / yes / none |
| Confluence linked page | skipped (paste enough) / yes / skipped (Jira enough) |
| Confluence search | skipped / N pages |

### 5. Assumptions and open question

| # | Assumption | Evidence |
|---|-----------|----------|
| 1 | ... | `path/to/file` |

**Question (only if a wrong choice would hit behaviour / API / data / permissions / security):**

> One plain question. Format: `A / B / value / skip`.

If nothing to ask: `No blockers.`

### 6. Confirm

> Reply `yes` to proceed to Turn 2, or send corrections. If you don't correct the assumptions, I'll use them.

Print **Benchmark** (footer) → **Stop.** Do not write Turn 2 in the same reply.

## Turn 2 â€” Plan (after `yes`, chat only)

Print **exactly these five sections**:

### 1. Scope

| Bucket | Items |
|---|---|
| IN | ... |
| OUT | ... |
| LIMITED (other repos) | ... |
| IRRELEVANT | ... |

### 2. Files to change

| Repo | File | Change | Why (â‰¤ 8 words) |
|---|------|--------|----------------|
| {{REPO_NAME}} | `src/...` | edit / new | ... |
| *(named remote)* | path or `folder not open â€” confirm` | suggested only | ... |

- Only cite paths that exist. New files must sit in an existing folder.
- Never plan writes in a repo that isn't open.
- **Do not include test files here** â€” tests are added later by `/generate-unit-tests`.

### 3. Plan (â‰¤ 6 steps)

| # | Step | File |
|---|------|------|
| 1 | ... | ... |

### 4. Assumptions carried into code

| # | Assumption | Impact if wrong |
|---|-----------|-----------------|
| 1 | ... | one line |

### 5. Ready + next

| Field | Value |
|---|---|
| Ready | Yes / No + one-line reason |
| Next | `/generate-code` (after your `yes`) |

### 6. Save plan handoff (when Ready: Yes)

Write **`docs/reports/<TICKET>-plan.md`** using the Turn 2 tables only (template: [docs/testing/ticket-plan.md](../../docs/testing/ticket-plan.md)). One chat line: `Saved docs/reports/<TICKET>-plan.md`.

Why: a **fresh chat** can run `/generate-code` from that file without replaying this whole thread (saves input tokens).

If Ready: No â€” do **not** write the plan file.

## Burn less on Turn 1

- Headline + description already in the message: use that text. Do not open Jira or Confluence.
- Key only: then read Jira description, acceptance criteria, and comments. **Skip Confluence** unless that Jira text is not enough.
- Search/read **only** paths needed for the matching-paths table â€” prefer `rg`/filename search over opening large files end-to-end.
- Do **not** dump Jira/Confluence bodies back into chat (cite key + 2â€“3 fact bullets).
- Cap exploration: if 5â€“8 solid matches exist, stop searching.

## Do not

- Print prose. Tables and bullets only.
- Combine Turn 1 and Turn 2.
- Ask multi-part questions.
- Invent files, repos, AC, or Confluence pages.
- Plan tests. Plan `AGENTS.md` edits. Plan work in unopened repos.
- Recommend more than one next command.
- Paste full Jira/Confluence pages into the reply.
- Fetch Jira when the user already pasted a headline and a description.

## End every turn (required)

Print **Benchmark** last â€” always (rule **0.H**). Turn 1 stop and Turn 2 both end with it.

```
## Benchmark â€” /analyze-ticket [Turn N]
| Metric | Value |
|--------|-------|
| Files read | |
| Files changed | 0 |
| Searches run | |
| Started | yyyy-MM-dd HH:mm:ss |
| Ended | yyyy-MM-dd HH:mm:ss |
| Duration | Xm Ys (e.g. 0m 12s â€” never <1m) |
| Model / mode | <from summarize / picker â€” never Agent> |
| Tokens (input) | <n from summarize --latest> |
| Tokens (output) | <n from summarize --latest> |
| Tokens (this command) | <n from summarize --latest> |
```

Before Tokens rows: run `node .cursor/hooks/token-usage-summarize.mjs --command /analyze-ticket --latest` in Shell (last tool before Benchmark) — **on Turn 1 and Turn 2, every time, no exceptions.** Paste every `| Tokens … |` line it prints as-is. Turn 2 is **not** "still open" for tokens the way Turn 1 is: Turn 1's `stop` hook already appended a real row to `.cursor/token-usage/log.jsonl` before Turn 2 started, so this command almost always returns real numbers on Turn 2 — if it prints nothing, that means you ran it from the wrong directory (must be repo root) or hooks are off, not that there is nothing to report. **Never** write `omitted`, `—`, or invent numbers — if summarize printed no Tokens lines after confirming you're at repo root, leave those rows out. Duration must be exact `Xm Ys` (never `<1m`). Model must be the real id/picker name (never `Agent`). No chat total in Benchmark. See [docs/command-rules.md](../../docs/command-rules.md) → Benchmark block.
