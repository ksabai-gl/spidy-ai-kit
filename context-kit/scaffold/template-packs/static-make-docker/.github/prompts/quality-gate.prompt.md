---
mode: 'agent'
description: 'Run bundle + Docker build checks for a static Makefile+Docker admin repo. No npm. Report pass/fail.'
---

# Quality gate - {{REPO_NAME}}

**Separate from `/code-review`.** This command runs this repo's build checks and reports pass/fail.

**Chat:** One pass/fail table + failures list (if any). No extra commentary.

Follow [validation-gate.md](../../docs/testing/validation-gate.md).

## Diff scope - added/modified files only

**Limit every check to this branch's changes.** List paths with `git diff --name-only {{PR_BASE}}...HEAD` (and `@{u}..HEAD` if upstream). Skip checks with no matching changed files. Do **not** fail or fix issues outside the diff.

## Commands - always live `{{MANIFEST_FILE}}` + Docker files

Do **not** hardcode a tool list. Open **this** repo's `{{MANIFEST_FILE}}`, `Dockerfile`, and
`docker-compose.yml` **now**. There is no `package.json` - never suggest `yarn`, `npm`, Vitest, or Jest.

{{QUALITY_GATE_CHECKLIST}}

Skip a checkbox with no matching target or file, or when **no changed file** triggers that row (report **skipped - out of scope**).

### Static admin - when to run each check

| Check | Run when diff includes | Skip when |
|-------|------------------------|-----------|
| **JS bundle** | Anything under `scripts/common/`, `Makefile`, or `lib/compiler.jar` | Only HTML/CSS/conf/images - no JS sources to rebundle |
| **Docker build** | `Dockerfile`, `docker-compose.yml`, bundled JS, `scripts/`, `styles/`, `*.html`, `conf/`, `images/` | Doc-only or AI-context-only changes (`.md`, `.cursor/`, etc.) |

Manual browser verify: only flows touched by the diff - not a full regression unless the user asks.

## Turn 1 - run and report (no edits)

Run each **in-scope** check, then output:

```markdown
# Quality gate - <TICKET or branch>

| Scope | `<N> changed files` | (summary or list paths) |
| Check | Command | Result | Evidence |
| JS bundle | … | pass / fail / skipped (out of scope) | … |
| Docker build | … | pass / fail / skipped (out of scope) | … |
| unit tests | … | N/A + evidence | … |
| integration tests | … | N/A + evidence | … |
| e2e | … | N/A or manual verify notes | … |
| lint | … | N/A + evidence | … |
| dependency advisories | … | N/A + evidence | … |
| Sonar | CI / N/A + evidence | … | … |

## Failures
- (none) **or** command, error summary

## Proposed fixes (only if something failed)
- What you would change, smallest scope
```

If **all checks pass:** say ready for `/code-review`. **Stop.** Do not edit files.

If **any check fails:** show the table + Preview. **Stop.** Do **not** fix in this turn.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. - do not invent tools; do not N/A without evidence.
