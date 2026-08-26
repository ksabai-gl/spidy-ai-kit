# Quality gate — {{REPO_NAME}}

**Separate from `/code-review`.** This command only runs this repo’s quality scripts and reports pass/fail. Ticket-file review is `/code-review`.

Follow [validation-gate.md](../../docs/testing/validation-gate.md).

## Scripts — always live `package.json`

Do **not** hardcode a tool list. Open **this** repo’s `package.json` **now**. If someone added or renamed a script (format, prettier, lint:fix), use the current names. Scaffold checklist below is a hint only — **live scripts win**.

{{QUALITY_GATE_CHECKLIST}}

Skip a checkbox that has no matching script. Do **not** invent Prettier, `sonar-scanner`, or a format script that is not here.

SonarQube is **CI after push** unless `package.json` already has a sonar script. Note that; do not run a scanner that is not a script here.

## Turn 1 — run and report (no edits)

Run each **local** script that exists (lint / format-if-present / test / build). Then output:

```markdown
# Quality gate — <TICKET or branch>

| Check | Command | Result | Evidence |
| lint | … | pass / fail / skipped (no script) | … |
| format | … | pass / fail / skipped | … |
| test | … | pass / fail / skipped | … |
| build | … | pass / fail / skipped | … |
| Sonar | CI / N/A + evidence | … | … |

## Failures
- (none) **or** file, command, error summary

## Proposed fixes (only if something failed)
- What you would change, smallest scope
```

If **all local checks pass:** say ready for `/code-review`. **Stop.** Do not edit files.

If **any local check fails:** show the table + proposed fixes. **Stop.** Do **not** fix and do **not** continue in this turn.

Ask the user to choose:

1. **Fix** — after **yes / apply / go** on the proposed fixes (Turn 2a).
2. **Continue despite fail** — only if they say so **explicitly** (e.g. “continue anyway”, “proceed with failures”, “continue even if it failed”). Record which checks failed and that the user waived them. Then they may run `/code-review`.

**`yes` alone means fix, not waive.** Vague “continue” / “go next” → ask which they mean. Do **not** treat `/code-review` or `/create-pr` as a silent waive.

## Turn 2a — fix only after **yes / apply / go**

Apply **only** the approved items.

- Lint / format: use this repo’s fix script if it exists (`lint:fix`, `format`). Do not invent Prettier.
- Test failed against existing product code: **keep the failure** unless the user approved a product fix, or the **test** itself is wrong. Do not patch `src/` to go green on your own.
- Build: only the approved smallest fix.
- Re-run the failed checks after a fix. Report the new table.

## Turn 2b — continue despite fail (explicit waive only)

No file edits unless they also approved a fix. State in chat (and later in `/final-report` / PR body):

- Which checks failed
- Exact user words that waived them
- Remaining risk

Then they may proceed to `/code-review`. `/create-pr` still drafts and **stops**; opening the PR needs its own yes, and the body must list the waived failures.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — do not invent tools; do not N/A without evidence; do not mix this command with `/code-review`.
