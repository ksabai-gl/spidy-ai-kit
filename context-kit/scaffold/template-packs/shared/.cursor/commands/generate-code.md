# Generate code — {{REPO_NAME}}

Follow this file. Do not open `docs/` or other markdown, except the plan file and the `AGENTS.md` files named below.

Follow **{{REFERENCE_REPO}}** patterns. Validation stays in `/quality-gate` and `/code-review`.

**Two replies only.** Reply 1: Preview, then Benchmark, then stop. Reply 2 (after `yes / apply / go`): apply, summary, test-scope handoff, then Benchmark. No essays, no recap of these rules. Calling this command is not approval to edit, and `Ready: Yes` on the plan is not approval either.

## Plan source

First hit wins:

1. The `/analyze-ticket` plan in this chat.
2. `docs/reports/<TICKET>-plan.md` (use this in a fresh chat).
3. Neither: tell them to run `/analyze-ticket`. Do not fetch Jira or Confluence, and do not re-explore the repo unless asked.

Read only the plan tables and the matching lines in the files under Files to change. Do not read a file end to end or re-read the ticket thread.

Stop and edit nothing when the plan says `already done`, lists no file to change, or lists a path that does not exist and is not marked `new`. Do not invent a file or an edit. Do not add work the plan did not name.

## Rules

1. **Match repo convention.** Grep one existing pattern and cite its file. If the repo does not do X, you do not.
2. **No tests.** They belong to `/generate-unit-tests` later.
3. **No drive-by edits.** No refactors or helpers unless the plan named them.
4. **One question at a time** (`A / B / skip`), only when truly blocked.
5. **Report failures.** Never weaken code to hide one.

## Before you act

1. Read this repo's `AGENTS.md` once per chat, plus the folder `AGENTS.md` for files you will touch. Re-read only after `/update-context`.
2. Load the plan source. Propose only IN SCOPE paths from the plan, or one new file the plan named.
3. Real unanswered question: ask and stop. Assumption already in the plan: build it and repeat it in the Preview.

## Reply 1 — Preview

Print exactly these sections.

### 1. Will apply

| File | Change | Reason (≤ 10 words) | Repo pattern cited |
|------|--------|---------------------|--------------------|
| path/from/plan.ts | edit / new | ... | `src/existing/example.ts` |

### 2. Will skip

| File | Why skipped |
|------|-------------|

### 3. Assumptions

| # | Assumption | Evidence in repo |
|---|-----------|------------------|

### 4. Question (omit if none)

> One plain question. Format: `yes / no`, `A / B`, or a value.

Then print: **Reply `yes` to apply as-is, or edit the tables above.** Then Benchmark. Stop.

## Reply 2 — Apply

After `yes / apply / go`: edit only the `Will apply` rows. If the user edited the tables, apply their edited version. Follow the cited patterns, no parallel utilities, no tests, no unrelated files. If you need a file that was not previewed, stop and ask.

Then print:

### Applied

| File | Change | What it does now |
|------|--------|------------------|

### Verification

Run lint and typecheck on the changed files, plus existing tests that touch them.

| Check | Result |
|-------|--------|
| Lint (changed files) | pass / fail / skipped — why |
| Build / typecheck | pass / fail / skipped — why |
| Tests hitting changed files | pass / fail / skipped — why |

### Next

`Next: /generate-unit-tests` — changed files need coverage (or skip with evidence → `/quality-gate`).

### Test-scope handoff

This file is required and is the one doc you may write. Write `docs/reports/<TICKET>-test-scope.md` with paths only:

~~~markdown
# Test scope — <TICKET>

## Unit (hooks / utils / pure)
| Production file | Suggested test file | Notes |
|-----------------|---------------------|-------|

## Integration (component + provider + MSW)
| Production file | Suggested spec | Notes |
|-----------------|----------------|-------|

## Skip
| Path | Why |
|------|-----|
~~~

Then print exactly these two lines, followed by Benchmark: