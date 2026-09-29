---
mode: 'agent'
description: 'Implement previewed changes; Benchmark every turn.'
---

# Generate code - {{REPO_NAME}}

Follow [`docs/command-rules.md`](../../docs/command-rules.md) -> **Output style** and **Slash command discipline**. Same command in Claude and Copilot.

Follow **{{REFERENCE_REPO}}** patterns and [docs/testing/validation-gate.md](../../docs/testing/validation-gate.md).

**Chat:** Preview tables only, then **Benchmark**, then stop. After yes: file list that changed + next command. No essays. No recap of these rules.

**HARD GATE:** Calling this command is **not** approval to edit. Print the Preview (**Will apply** vs **Will skip**) → print **Benchmark** (footer) → **stop**. Implement only the "Will apply" rows after **yes / apply / go**. Ready: Yes on the plan is not enough by itself.

**Every turn ends with Benchmark** (rule **0.H**) — preview stop and post-apply. Omitting it is incomplete.

## Plan source (required - cheap handoff)

Resolve the ticket plan in this order (stop at first hit):

1. **This chat** - approved `/analyze-ticket` Turn 2 already present.
2. **Plan file** - `docs/reports/<TICKET>-plan.md` (written at end of analyze Turn 2). Prefer this when the user starts a **fresh chat**.
3. **Missing** - tell them to run `/analyze-ticket` (or point at the plan path). Do **not** re-fetch all of Jira/Confluence and re-explore the repo from scratch unless they ask.

Read **only** the plan tables + the files listed under **Files to change**. Do not re-read the whole ticket thread.

See [docs/testing/ticket-plan.md](../../docs/testing/ticket-plan.md).

## Hard rules

| # | Rule |
|---|---|
| 1 | **Preview first, always.** Print `Will apply` + `Will skip` + `Assumptions` → **Benchmark** → **stop**. Wait for `yes / apply / go`. |
| 2 | **Match repo convention.** Grep one existing pattern. If the repo doesn't do X, you don't. Cite the file. |
| 3 | **No unsolicited tests.** Tests = `/generate-unit-tests` later. |
| 4 | **No drive-by edits.** No refactors or helpers unless the plan named them. |
| 5 | **One question at a time** (`A / B / skip`) if truly blocked. |
| 6 | **Post-apply summary required.** `Applied` + `Verification` + `Next` only. |
| 7 | **Report failures.** Never weaken code to hide a fail. |

## Before you act

1. Re-read **this** repo's `AGENTS.md` (and folder `AGENTS.md` for files you will touch).
2. Load the **plan source** above - do not invent scope.
3. Real unanswered question -> ask, **stop**. Assumption already in the plan -> build it; repeat in Preview.
4. Propose **only** IN SCOPE paths from the plan (or one new file the plan named).

## Turn 1 - Preview (chat only)

Print **exactly** these sections:

### 1. Will apply

| File | Change | Reason (≤ 10 words) | Repo pattern cited |
|------|--------|---------------------|--------------------|
| path/from/plan.ts | edit / new | ... | `src/existing/example.ts` |

### 2. Will skip

| File | Why skipped |
|------|-------------|
| ... | ... |

### 3. Assumptions

| # | Assumption | Evidence in repo |
|---|-----------|------------------|
| 1 | ... | `path/to/pattern.ts` |

### 4. Question (omit if none)

> One plain question. Format: `yes / no` or `A / B` or a value.

Then: **Reply `yes` to apply as-is, or edit the tables above.** Print **Benchmark** (section below) → **Stop.**

## Turn 2 - Apply (after `yes`)

- Edit **only** `Will apply` files.
- Follow cited patterns; no parallel utilities.
- No tests. No unrelated files.
- Need a file not previewed -> **stop and ask**.

## Turn 3 - Post-apply summary

### Applied

| File | Change | What it does now |
|------|--------|------------------|
| ... | edit / new | one-line |

### Verification

| Check | Result |
|-------|--------|
| Lint (changed files) | pass / fail / skipped - why |
| Build / typecheck | pass / fail / skipped - why |
| Tests hitting changed files | pass / fail / skipped - why |

### Next

`Next: /generate-unit-tests` - changed files need coverage (or skip with evidence -> `/quality-gate`).

### Save test-scope handoff (required when files were applied)

Write **`docs/reports/<TICKET>-test-scope.md`** (thin - paths only):

```markdown
# Test scope - <TICKET>

## Unit (hooks / utils / pure)
| Production file | Suggested test file | Notes |
|-----------------|---------------------|-------|
| `src/...` | `src/...test.ts` | |

## Integration (component + provider + MSW)
| Production file | Suggested spec | Notes |
|-----------------|----------------|-------|
| `src/...` | `src/...` | |

## Skip
| Path | Why |
|------|-----|
| | no unit surface / covered elsewhere |
```

End with exactly these two lines:

```
Saved docs/reports/<TICKET>-test-scope.md
Recommended: open a NEW chat now, then run /generate-unit-tests <TICKET> - it reads this file, not this thread. Cheaper if this chat is already long.
```

Later `/generate-*-tests` must prefer this file over re-exploring the repo.

## Do not

- Re-run full `/analyze-ticket` exploration when a plan file or approved plan exists.
- Write tests/docs/config unless asked.
- Edit files not in the preview.
- Print essays or "you can also…".

## End every turn (required)

Print **Benchmark** last - always (rule **0.H**). Preview stop and post-apply both end with it.

```
## Benchmark - /generate-code
| Metric | Value |
|--------|-------|
| Files read | |
| Files changed | |
| Searches run | |
| Started | yyyy-MM-dd HH:mm:ss |
| Ended | yyyy-MM-dd HH:mm:ss |
| Duration | Xm Ys (e.g. 0m 12s — never <1m) |
| Model / mode | <from summarize / picker — never Agent> |
| Tokens (input) | <n from summarize --latest> |
| Tokens (output) | <n from summarize --latest> |
| Tokens (this command) | <n from summarize --latest> |
```

Before Tokens rows: run `node .cursor/hooks/token-usage-summarize.mjs --command /<this-command> --latest` in Shell. Paste Model (if printed) + Tokens (input/output/this command). Duration must be exact `Xm Ys` (never `<1m`). Model must be the real id/picker name (never `Agent`). No chat total in Benchmark. See [docs/command-rules.md](../../docs/command-rules.md) → Benchmark block.
