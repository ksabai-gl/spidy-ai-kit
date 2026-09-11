# Generate code — {{REPO_NAME}}# Generate code — {{REPO_NAME}}



Follow [`docs/command-rules.md`](../../docs/command-rules.md) → **Output style** and **Slash command discipline**. Same command in Claude and Copilot.Follow **{{REFERENCE_REPO}}** patterns and [docs/testing/validation-gate.md](../../docs/testing/validation-gate.md).



## Hard rules**Chat:** Preview = two tables only, then stop. After yes: file list that changed + next command. No essays. No recap of these rules.



| # | Rule |**HARD GATE:** Calling this command is **not** approval to edit. Print the Preview (**Will apply** files vs **Will ignore / skip**) → **stop**. The user can drop or add files **now**. Implement only the “Will apply” rows after **yes / apply / go**. Ready: Yes on the plan is not enough by itself.

|---|---|

| 1 | **Preview first, always.** Print `Will apply` + `Will skip` tables + `Assumptions` table → **stop**. Do nothing until user says `yes / apply / go`. |**Before you act**

| 2 | **Match repo convention over "best practice".** Grep for one existing case of the pattern. If the repo doesn't do X, you don't do X. Cite the file. |

| 3 | **No unsolicited tests.** `/generate-code` does **not** write tests. Tests happen via `/generate-unit-tests` after user explicitly asks. |1. Re-read **this** repo’s `AGENTS.md` (and folder `AGENTS.md` for the files you will touch). If `/update-context` just ran, use that version — not an earlier chat.

| 4 | **No drive-by edits.** No refactors, no "while I'm here" fixes, no new helpers unless the plan named them. |2. [docs/command-rules.md](../../docs/command-rules.md) — do not invent files; do not N/A without evidence.

| 5 | **One question at a time.** If unclear, ask **one** question with answer format `A / B / skip` — do not batch. |3. **Question vs assumption.** A real unanswered question → ask it plainly (with your suggested answer), **stop**, do not code. An assumption the plan already stated → **build it that way** and repeat it in the Preview (*“Assuming X — say so if that's wrong”*) so one line can correct it. Do not re-ask what the plan already decided, and do not block on Confluence if Turn 1 skipped it because Jira was enough.

| 6 | **Post-apply summary is required.** After writing files, print the `Applied` table + `Verification` table + `Next` (one command). Nothing else. |4. Propose **only** IN SCOPE files that already exist (or one new file if the plan named it). No redundant helpers, unused exports, or drive-by refactors.

| 7 | **Report failures, don't hide them.** If lint/test fails after apply, list the failure. Never weaken code to make it pass. |

## After yes

## Turn 1 — Preview (chat only, no file writes)

- Smallest change that meets the AC in **this** repo.

Print **exactly these four sections**, nothing else:- Follow existing patterns in the cited files. Do not add a parallel utility if one exists.

- LIMITED leftovers stay leftover — do not implement another Git remote here.

### 1. Will apply- Show the diff. Do not commit or push unless they asked.



| File | Change | Reason (≤ 10 words) | Repo pattern cited |## Request

|------|--------|---------------------|--------------------|

| path/from/plan.ts | edit / new | ... | `src/existing/example.ts` |<!-- ticket / AC -->


### 2. Will skip

| File | Why skipped |
|------|-------------|
| ... | ... |

### 3. Assumptions (one line each)

| # | Assumption | Evidence in repo |
|---|-----------|------------------|
| 1 | ... | `path/to/pattern.ts` |

### 4. Question (only if truly needed — else omit)

> One plain question. Answer format: `yes / no` or `A / B` or a value.

Then print: **"Reply `yes` to apply as-is, or edit the tables above."** Stop.

## Turn 2 — Apply (after `yes`)

- Edit **only** files in `Will apply`.
- Follow cited repo pattern; do not introduce a parallel utility.
- Do **not** write tests. Do **not** touch unrelated files.
- If a file needs a change you did not preview, **stop and ask** — do not silently expand scope.

## Turn 3 — Post-apply summary (required)

Print **exactly these three sections**, nothing else:

### Applied

| File | Change | What it does now |
|------|--------|------------------|
| ... | edit / new | one-line result |

### Verification

| Check | Result |
|-------|--------|
| Lint (changed files) | ✅ / ❌ / skipped — why |
| Build / typecheck | ✅ / ❌ / skipped — why |
| Existing tests hitting changed files | ✅ / ❌ / skipped — why |

### Next

- Recommended: `/generate-unit-tests` (adds coverage for the changed files above) — or `skip`.
- Then: `/code-review` → `/push-code` → `/create-pr`.

## Do not

- Write tests, docs, or config unless the user explicitly asked.
- Edit files not in the previewed list.
- Print explanations, feature tours, or "you can also…" suggestions.
- Reapply after failure without asking.
- Add belt-and-braces defenses (client-side gates when server already does it, extra null checks the repo doesn't use, etc.) unless the plan explicitly said so.

## Anti-hallucination

Before proposing any new function / selector / component:

1. Grep the repo for the concern (feature flag, tab list, error handling, etc.).
2. If a similar utility exists → extend it, don't create a parallel one.
3. If the repo delegates the concern elsewhere (BFF, backend, host app) → **do not add a client-side duplicate**.
4. Cite the evidence in the `Assumptions` table.
5. Skim [`docs/examples/good-vs-bad.md`](../../docs/examples/good-vs-bad.md) for a similar case before writing.
