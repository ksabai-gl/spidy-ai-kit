---
mode: 'agent'
description: 'Review diff; Benchmark every turn.'
---

# Code review - {{REPO_NAME}}

`/code-review` runs the scan script. No model. The checklist follows the files in the change: frontend, backend, automation, or API tests. Every run also checks secrets, weak or skipped tests, debugger, and shared/config/env/auth files. `/code-review yes` writes the review PDF. `/code-review address` is the only model step.

Follow **{{REFERENCE_REPO}}** + [validation-gate.md](../../docs/testing/validation-gate.md).

**Separate from `/quality-gate`.** Do **not** run lint/test/build here. If `/quality-gate` has not run this session, tell the user to run it first and **stop**. If the last gate **failed**: **stop**, unless the user **explicitly** waived ("continue anyway" / "proceed with failures"). A later `/code-review` is **not** a waive. Record waived failures in the review.

Check tests use **{{TEST_IMPORT}}** and Test scope is covered.

Findings in chat only: a **table** (`file:line` | issue | severity). No essay. **Do not** edit to "fix" findings unless the user approved after this review (then `/generate-code`).

Review changed files only. Do not open the rest of the repo or unchanged existing files.

Changed files are the union of staged (`git diff --name-only --cached`), unstaged (`git diff --name-only`), untracked (`git ls-files --others --exclude-standard`), and commits (`git diff --name-only {{PR_BASE}}...HEAD`). Staged-only is not enough.

## DoD validation (Definition of Done)

Run these checks **against those changed files only** - never invent findings, never mark N/A without evidence. If a category truly doesn't apply to this change, write `N/A - <one-line reason from those files>`.

If `sdlc.config.json` exists at repo root, read its `thresholds` and use those numbers; otherwise use the defaults in brackets.

| # | Category | What to check | Threshold (default) |
|---|---|---|---|
| 1 | **Convention** | Matches `AGENTS.md`: exports, folder rules, naming | - |
| 2 | **Tests** | Imports from **{{TEST_IMPORT}}**; Test scope from `/analyze-ticket` covered; no skipped tests without a linked ticket | coverage ≥ **80%** on **changed files only** (rule 0.B) |
| 3 | **i18n / localization** | Zero hardcoded user-facing strings in changed files; keys added to correct bundle/namespace | - |
| 4 | **Accessibility (a11y)** | Interactive elements have roles/labels; keyboard nav preserved; no removed `aria-*` | - |
| 5 | **Security** | No secrets/tokens in diff; input from user rendered safely; new deps from allow-listed registry | - |
| 6 | **Performance** | No obvious N+1 fetch, no synchronous heavy work on render, memoization where existing pattern uses it | Lighthouse ≥ **90** (if repo runs LH) |
| 7 | **Dependencies** | New/upgraded packages justified; no downgrades; lockfile updated | - |
| 8 | **Scope** | Diff matches IN-SCOPE from `/analyze-ticket`; no unrelated refactors | - |

Output DoD as a compact table: `# | Category | Status (✅ / ⚠️ / ❌ / N/A) | Evidence (file:line)`.
If any row is ❌ -> overall verdict = **request changes**.

End every reply with Next. Review finished -> `Next: /final-report`.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. - do not invent missing tests/tools; do not mark N/A without evidence; do not recommend extra commands unless they apply.

## End every turn (required)

Print **Benchmark** last - always (rule **0.H**).

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /code-review --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers.
