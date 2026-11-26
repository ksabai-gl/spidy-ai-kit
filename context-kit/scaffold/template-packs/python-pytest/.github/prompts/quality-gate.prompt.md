---
mode: 'agent'
description: 'Run this Python repo declared checks (pytest, lint, Databricks bundle validate) and report pass/fail. No dependency means skipped, not passing. Never deploy.'
---
# Quality gate - {{REPO_NAME}}

**Separate from `/code-review`.** This command only runs this repo's build checks and reports pass/fail. Ticket-file review is `/code-review`.

**Chat:** One pass/fail table + failures list (if any). No extra commentary.

Follow [validation-gate.md](../../docs/testing/validation-gate.md).

## Diff scope - added/modified files only

**Limit every check to this branch's changes.** List paths with `git diff --name-only {{PR_BASE}}...HEAD` (and `@{u}..HEAD` if upstream). Skip checks with no matching changed files. Do **not** fail or fix issues outside the diff.

### Python - when to run each layer

| Check | Run when diff includes | Skip when |
|-------|------------------------|-----------|
| **Lint / static analysis** | Changed `src/**` or lint config | No Python sources or lint config in diff |
| **Unit tests** | Changed production or test code under `tests/**` | No test-relevant paths in diff |
| **Integration tests** | Changed data-contract/connectivity code | No integration-relevant paths, or no `tests/integration` folder |
| **Bundle validate** | Changed `databricks.yml` or `src/**` | No Databricks Asset Bundle in this repo |

## Commands - always live `{{MANIFEST_FILE}}`

Do **not** hardcode a tool list. Open **this** repo's `{{MANIFEST_FILE}}` (and `requirements.txt` /
`setup.py`) **now** - dependencies get added and renamed. The scaffold checklist below is a hint only -
**the live manifest wins**.

{{QUALITY_GATE_CHECKLIST}}

Skip a checkbox with no matching config. Do **not** invent `ruff`, `flake8`, `black`, `pylint`, `tox`,
`sonar-scanner`, Veracode, or Snyk if it is not declared. There is no `package.json`, `pom.xml`, or Gradle
build here - never suggest `yarn`, `npm`, Maven, or Gradle.

## Unit vs integration - report them separately

`{{UNIT_TEST_CMD}}` and `{{INTEGRATION_TEST_CMD}}` are **different rows**. Do not collapse them.

**Integration tests need a real dependency** (database, Databricks cluster, external API). If that
dependency is unavailable, the tests do not execute - that is **skipped**, never **pass**.

## Dependency advisories (keep this fast)

Declared dependencies only - not SAST, not Veracode. **Do not wait more than 60 seconds.**

1. If `pip-audit` is already installed/declared, run it (60s max).
2. If it is **not** declared: **N/A** with evidence. Do **not** install it to satisfy this row.
3. Still running at **60 seconds**: kill it, mark **skipped (timeout)** - **not** fail.
4. No network: **skipped (network)** - not fail.

This row must not stall the gate. Lint / test still run even if advisories are skipped.

## Turn 1 - run and report (no edits)

Run each **in-scope** check, then output:

```markdown
# Quality gate - <TICKET or branch>

| Scope | `<N> changed files` | (summary or list paths) |
| Check | Command | Result | Evidence |
| lint | … | pass / fail / skipped (out of scope) | … |
| unit tests | … | pass / fail / skipped (out of scope) | diff-related only |
| integration tests | … | pass / fail / skipped (out of scope / no dependency) | … |
| bundle validate | … | pass / fail / N/A (no databricks.yml) | … |
| dependency advisories | … | pass / fail / N/A (not declared) | high/critical only; 60s max |
| Sonar | CI / N/A + evidence | … | … |

## Failures
- (none) **or** file, command, error summary

## Proposed fixes (only if something failed)
- What you would change, smallest scope
```

If **all checks pass:** say ready for `/code-review`. **Stop.** Do not edit files.

If **any check fails:** show the table + Preview of proposed fixes (**Will apply** vs skip). **Stop.** Do **not** fix and do **not** continue in this turn.

Ask the user to choose:

1. **Fix** - after **yes / apply / go** on the proposed fixes (Turn 2a).
2. **Continue despite fail** - only if they say so **explicitly**. Record which checks failed and that the user waived them.

**`yes` alone means fix, not waive.** Vague "continue" / "go next" -> ask which they mean.

## Turn 2a - fix only after **yes / apply / go**

Apply **only** the approved items.

- Lint: use the declared tool's apply/fix mode (e.g. `ruff check --fix`, `black .`) if it exists. Do not invent one.
- Test failed against existing product code: **keep the failure** unless the user approved a product fix, or the **test** itself is wrong. Do not patch `src/**` to go green or skip the test.
- Dependency advisories: smallest version bump for the **high/critical** package. Do not bump unrelated pins.
- Re-run the failed checks after a fix. Report the new table.

## Turn 2b - continue despite fail (explicit waive only)

No file edits unless they also approved a fix. State in chat (and later in `/final-report` / PR body):

- Which checks failed
- Exact user words that waived them
- Remaining risk

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) - do not invent tools; do not N/A without evidence; do not mix this command with `/code-review`.
