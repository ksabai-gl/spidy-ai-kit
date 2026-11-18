---
mode: 'agent'
description: 'Run this JVM repo declared build checks and report pass/fail. Separate unit from integration. No Docker means skipped, not passing.'
---

# Quality gate - {{REPO_NAME}}

**Separate from `/code-review`.** This command only runs this repo's build checks and reports pass/fail. Ticket-file review is `/code-review`.

**Chat:** One pass/fail table + failures list (if any). No extra commentary.

Follow [validation-gate.md](../../docs/testing/validation-gate.md).

## Diff scope - added/modified files only

**Limit every check to this branch's changes.** List paths with `git diff --name-only {{PR_BASE}}...HEAD` (and `@{u}..HEAD` if upstream). Skip checks with no matching changed files. Do **not** fail or fix issues outside the diff.

### JVM - when to run each layer

| Check | Run when diff includes | Skip when |
|-------|------------------------|-----------|
| **Static analysis** | Changed `src/main/java/**` or build config | No Java sources or lint config in diff |
| **Unit tests** | Changed production or unit test code | No unit-relevant paths - use targeted test class/method if the build supports it |
| **Integration tests** | Changed repository/entity/integration test code | No integration-relevant paths in diff |
| **Build** | Changed sources, resources, or build files | Doc-only / context-only changes |

## Goals / tasks - always live `{{MANIFEST_FILE}}`

Do **not** hardcode a tool list. Open **this** repo's `{{MANIFEST_FILE}}` **now**. Plugins and tasks get added
and renamed. The scaffold checklist below is a hint only - **the live build file wins**.

{{QUALITY_GATE_CHECKLIST}}

Skip a checkbox with no matching plugin or task. Do **not** invent Spotless, Checkstyle, PMD, JaCoCo,
`sonar-scanner`, Veracode, or Snyk if it is not declared. There is no `package.json` here - never suggest
`yarn`, `npm`, or a Node script.

## Unit vs integration - report them separately

`{{UNIT_TEST_CMD}}` and `{{INTEGRATION_TEST_CMD}}` are **different rows**. Do not collapse them, and do not
report one as covering the other.

**Integration tests need Docker** when Testcontainers is used. If Docker is not running, the tests do not
execute - that is **skipped**, never **pass**. This is the most common false green in a JVM repo, so state
plainly which of the two ran.

If the repo splits `*Test` from `*IT`, confirm which command actually picks up which set before claiming a
layer passed.

## Dependency advisories (keep this fast)

Declared plugins only - not SAST, not Veracode. **Do not run a full dependency download first.** **Do not wait more than 60 seconds.**

1. If OWASP dependency-check is declared, run it (60s max).
2. If it is **not** declared: **N/A** with evidence. Do **not** add the plugin to satisfy this row.
3. Still running at **60 seconds**: kill it, mark **skipped (timeout)** - **not** fail.
4. No network to the artifact repository: **skipped (network)** - not fail.

This row must not stall the gate. Lint / test / build still run even if advisories are skipped.

## Turn 1 - run and report (no edits)

Run each **in-scope** check, then output:

```markdown
# Quality gate - <TICKET or branch>

| Scope | `<N> changed files` | (summary or list paths) |
| Check | Command | Result | Evidence |
| static analysis | … | pass / fail / skipped (out of scope) | … |
| unit tests | … | pass / fail / skipped (out of scope) | diff-related only |
| integration tests | … | pass / fail / skipped (out of scope / no Docker) | … |
| build | … | pass / fail / skipped | … |
| dependency advisories | … | pass / fail / N/A (plugin not declared) | high/critical only; 60s max |
| Sonar | CI / N/A + evidence | … | … |

## Failures
- (none) **or** class, command, error summary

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

- Formatting: use the declared tool's apply goal (e.g. `spotless:apply`) if it exists. Do not invent one.
- Test failed against existing product code: **keep the failure** unless the user approved a product fix, or the **test** itself is wrong. Do not patch `src/main/java` to go green, weaken an assertion, or add `@Disabled`.
- Build: only the approved smallest fix.
- Dependency advisories: smallest version bump for the **high/critical** artifact. Do not bump the parent BOM wholesale.
- Re-run the failed checks after a fix. Report the new table.

## Turn 2b - continue despite fail (explicit waive only)

No file edits unless they also approved a fix. State in chat (and later in `/final-report` / PR body):

- Which checks failed
- Exact user words that waived them
- Remaining risk

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. - do not invent tools; do not N/A without evidence; do not mix this command with `/code-review`.
