# Generate code — {{REPO_NAME}}

Follow **{{REFERENCE_REPO}}** patterns and [docs/testing/validation-gate.md](../../docs/testing/validation-gate.md).

**Chat:** Preview = two tables only, then stop. After yes: file list that changed + next command. No essays. No recap of these rules.

**HARD GATE:** Calling this command is **not** approval to edit. Print the Preview (**Will apply** files vs **Will ignore / skip**) → **stop**. The user can drop or add files **now**. Implement only the “Will apply” rows after **yes / apply / go**. Ready: Yes on the plan is not enough by itself.

**Before you act**

1. Re-read **this** repo’s `AGENTS.md` (and folder `AGENTS.md` for the files you will touch). If `/update-context` just ran, use that version — not an earlier chat.
2. [docs/command-rules.md](../../docs/command-rules.md) — do not invent files; do not N/A without evidence.
3. **Question vs assumption.** A real unanswered question → ask it plainly (with your suggested answer), **stop**, do not code. An assumption the plan already stated → **build it that way** and repeat it in the Preview (*“Assuming X — say so if that's wrong”*) so one line can correct it. Do not re-ask what the plan already decided, and do not block on Confluence if Turn 1 skipped it because Jira was enough.
4. Propose **only** IN SCOPE files that already exist (or one new file if the plan named it). No redundant helpers, unused exports, or drive-by refactors.

## After yes

- Smallest change that meets the AC in **this** repo.
- Follow existing patterns in the cited files. Do not add a parallel utility if one exists.
- LIMITED leftovers stay leftover — do not implement another Git remote here.
- Show the diff. Do not commit or push unless they asked.

## Request

<!-- ticket / AC -->
