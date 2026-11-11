# Ticket plan handoff — {{REPO_NAME}}

**Problem:** A long chat burns input tokens every turn. A **fresh chat** drops history — but `/generate-code` still needs the analyze plan.

**Fix:** When `/analyze-ticket` prints **Ready: Yes**, save a **thin plan file**. Later commands (same or new chat) read that file instead of replaying Jira + repo exploration.

## File

```
docs/reports/<TICKET>-plan.md
```

Example: `docs/reports/ATS-123-plan.md`

- Tables only: Scope, Files to change, Plan, Ready. Same sections as `/analyze-ticket`.
- No Jira dump, no Confluence paste, no file contents.
- If the plan is wrong, stay on `/analyze-ticket` and overwrite the same path.

## When to write

| Moment | Action |
|--------|--------|
| `/analyze-ticket` plan reply, **Ready: Yes** | Write the plan file. Do not wait for another turn |
| Plan corrected on `/analyze-ticket` | Overwrite the plan file |
| User says not to save | Skip; stay chat-only |

Default: **write the plan file** in the plan reply when Ready: Yes. One line in chat: `Saved docs/reports/<TICKET>-plan.md`.

## Template

```markdown
# Plan — <TICKET>

Date:
Repo: {{REPO_NAME}}
Branch:

## Scope

| Bucket | Items |
|--------|-------|
| IN | ... |
| OUT | ... |

## Files to change

| Repo | File | Change | Why |
|------|------|--------|-----|
| {{REPO_NAME}} | `src/...` | edit / new | ... |

## Plan (≤ 6 steps)

| # | Step | File |
|---|------|------|
| 1 | ... | ... |

## Assumption

Leave empty when nothing was assumed. Otherwise one line: Assuming X, because `path`.

## Ready

| Field | Value |
|-------|-------|
| Ready | Yes |
| Next | `/generate-code` |
```

## Consumers

| Command | How to use the plan / scope files |
|---------|--------------------------|
| `/generate-code` | Prefer plan file; after apply write `docs/reports/<TICKET>-test-scope.md` |
| `/generate-unit-tests` | Prefer **test-scope** file → else git diff paths only; **≤ 5** prod reads |
| `/generate-integration-tests` | Prefer **test-scope** Integration rows; **≤ 4** prod reads |
| `/final-report` | Optional: cite plan path under Scope |
| `/quality-gate` | Terminal script only — no plan required |

## Why test commands still look “huge”

| Cause | What to do |
|-------|------------|
| **Same `conversation_id`** — history re-sent every turn | After code is done, optional **new chat** + test-scope file (biggest cut) |
| Agent re-reads `command-rules` + broad `src/` | Obey read caps in `/generate-*-tests` |
| Running tests “in the model” | Use `run-tests.mjs` — execution is free of model tokens; only paste is billed |

**Same chat is allowed**, but input will keep climbing (~150k → 370k in your log). Docs cut **re-exploration**; they do **not** shrink already-attached chat history.

## Burn less (with handoff)

1. Finish analyze in chat A → plan file saved.
2. **New chat** → `/generate-code <TICKET>` (or open the plan file + run the command).
3. Later stages can also be fresh chats reading git diff + plan — not the whole analyze transcript.
4. **Tests / quality gate:** run in the **terminal** (`run-tests.mjs` / `run-quality-gate.mjs`); paste output into chat. Fresh chat is fine — no analyze history required.

## What the kit cannot remove

Cursor still attaches rules, open tabs, and MCP results for **that** turn. The plan file only avoids **re-paying** for analyze exploration and long chat history. Terminal runners avoid paying the model to “simulate” lint/test/build.

See also: [token-usage.md](./token-usage.md).
