# Quality gate — {{REPO_NAME}}

**Separate from `/code-review`.** This command only runs this repo’s quality scripts and reports pass/fail. Ticket-file review is `/code-review`.

**Chat:** One pass/fail table + failures list (if any). No extra commentary.

Follow [validation-gate.md](../../docs/testing/validation-gate.md).

## Diff scope — added/modified files only

**Limit every check to this branch's changes.** Do **not** run whole-repo lint/test/build by default, and do **not** fail or fix issues in files outside the diff.

### 1. List changed files (required first step)

```bash
git diff --name-only {{PR_BASE}}...HEAD
```

If the branch tracks an upstream: also `git diff --name-only @{u}..HEAD`. Use the **union**. If both are empty, report **nothing to gate** and **stop**.

### 2. Run a check only when changed paths require it

| Check | Run when | Skip (report as **skipped — out of scope**) |
|-------|----------|-----------------------------------------------|
| **lint** | At least one changed lintable source file | No lintable files in diff |
| **format** | Same as lint | No lintable files in diff |
| **test** | Changed production/test code covered by tests | No test-relevant files in diff |
| **build** | Changed files affect build output (sources, config, manifests) | No build inputs in diff |
| **dependency advisories** | `package.json` or a lockfile changed | Lockfiles unchanged |

Prefer **file-scoped** commands when this repo supports them (e.g. ESLint on listed paths, Vitest/Jest on related tests). If a tool is whole-repo only, run it **only when** the diff touches that layer, and **do not** treat failures in unchanged files as blocking — note pre-existing failures separately.

**Do not** edit files outside the diff to make the gate green unless the user explicitly approves.

## Scripts — always live `package.json`

Do **not** hardcode a tool list. Open **this** repo’s `package.json` **now**. If someone added or renamed a script (format, prettier, lint:fix), use the current names. Scaffold checklist below is a hint only — **live scripts win**.

{{QUALITY_GATE_CHECKLIST}}

Skip a checkbox that has no matching script. Do **not** invent Prettier, `sonar-scanner`, Veracode, Snyk, or a format script that is not here.

SonarQube / org SAST (Veracode) are **CI after push** unless `package.json` already has that script. Note that; do not run a scanner that is not a script here.

## Dependency advisories (keep this fast)

Lockfile CVEs only — not SAST, not Veracode. **Do not `yarn install` / `npm install` first.** **Do not wait more than 60 seconds.**

1. If `package.json` has `audit`, `security`, or `veracode` — run **that** script (still 60s max).
2. Else run the package manager audit, **high/critical only** (low/moderate: list, do **not** fail):
   - Yarn Berry: `yarn npm audit --environment production --severity high`
   - Yarn 1: `yarn audit --groups dependencies --level high`
   - npm: `npm audit --omit=dev --audit-level=high`
   - pnpm: `pnpm audit --audit-level high --prod`
3. If the command is unknown, try the other Yarn form once. If both fail to start: **skipped** + evidence.
4. If still running at **60 seconds**: kill it, mark **skipped (timeout / registry)** — **not** fail. Continue lint/test/build.
5. No network / 401 to the registry: **skipped (network)** — not fail.

This row must not stall the gate. Lint / test / build still run even if audit is skipped.

## Turn 1 — run and report (no edits)

Run each **in-scope** local script (lint / format-if-present / test / build) **and** dependency advisories when lockfiles changed. Then output:

```markdown
# Quality gate — <TICKET or branch>

| Scope | `<N> changed files` | (summary or list paths) |
| Check | Command | Result | Evidence |
| lint | … | pass / fail / skipped (out of scope) | changed paths only |
| format | … | pass / fail / skipped (out of scope) | … |
| test | … | pass / fail / skipped (out of scope) | related to diff only |
| build | … | pass / fail / skipped (out of scope) | … |
| dependency advisories | … | pass / fail / skipped (lockfile unchanged) | high/critical only; 60s max |
| Sonar | CI / N/A + evidence | … | … |

## Failures
- (none) **or** file, command, error summary

## Proposed fixes (only if something failed)
- What you would change, smallest scope
```

If **all local checks pass:** say ready for `/code-review`. **Stop.** Do not edit files.

If **any local check fails:** show the table + Preview of proposed fixes (**Will apply** vs skip). **Stop.** Do **not** fix and do **not** continue in this turn.

Ask the user to choose:

1. **Fix** — after **yes / apply / go** on the proposed fixes (Turn 2a).
2. **Continue despite fail** — only if they say so **explicitly** (e.g. “continue anyway”, “proceed with failures”, “continue even if it failed”). Record which checks failed and that the user waived them. Then they may run `/code-review`.

**`yes` alone means fix, not waive.** Vague “continue” / “go next” → ask which they mean. Do **not** treat `/code-review` or `/create-pr` as a silent waive.

## Turn 2a — fix only after **yes / apply / go**

Apply **only** the approved items.

- Lint / format: use this repo’s fix script if it exists (`lint:fix`, `format`). Do not invent Prettier.
- Test failed against existing product code: **keep the failure** unless the user approved a product fix, or the **test** itself is wrong. Do not patch `src/` to go green on your own.
- Build: only the approved smallest fix.
- Dependency advisories: smallest version bump for the **high/critical** package (do not blanket `yarn upgrade`). Re-run the audit (60s max).
- Re-run the failed checks after a fix. Report the new table.

## Turn 2b — continue despite fail (explicit waive only)

No file edits unless they also approved a fix. State in chat (and later in `/final-report` / PR body):

- Which checks failed
- Exact user words that waived them
- Remaining risk

Then they may proceed to `/code-review`. `/create-pr` still drafts and **stops**; it creates the PR after yes (does **not** merge). The body must list the waived failures.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — do not invent tools; do not N/A without evidence; do not mix this command with `/code-review`.
