---
mode: 'agent'
description: 'Review diff; Benchmark every turn.'
---

# Code review - {{REPO_NAME}}

Follow **{{REFERENCE_REPO}}** + [validation-gate.md](../../docs/testing/validation-gate.md).

**Separate from `/quality-gate`.** Do **not** run lint/test/build here. If `/quality-gate` has not run this session, tell the user to run it first and **stop**. If the last gate **failed**: **stop**, unless the user **explicitly** waived ("continue anyway" / "proceed with failures"). A later `/code-review` is **not** a waive. Record waived failures in the review.

Check tests use **{{TEST_IMPORT}}** and Test scope is covered.

Findings in chat only: a **table** (`file:line` | issue | severity). No essay. **Do not** edit to "fix" findings unless the user approved after this review (then `/generate-code` or `/address-review`).

## DoD validation (Definition of Done)

Run these checks **against the diff only** - never invent findings, never mark N/A without evidence. If a category truly doesn't apply to this diff, write `N/A - <one-line reason from the diff>`.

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

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) - do not invent missing tests/tools; do not mark N/A without evidence; do not recommend extra commands unless they apply.

## End every turn (required)

Print **Benchmark** last - always (rule **0.H**).

```
## Benchmark - /code-review
| Metric | Value |
|--------|-------|
| Files read | |
| Files changed | 0 |
| Searches run | |
| Findings count | |
| Coverage of changes | |
| Started | yyyy-MM-dd HH:mm:ss |
| Ended | yyyy-MM-dd HH:mm:ss |
| Duration | Xm Ys (e.g. 0m 12s — never <1m) |
| Model / mode | <from summarize / picker — never Agent> |
| Tokens (input) | <n from summarize --latest> |
| Tokens (output) | <n from summarize --latest> |
| Tokens (this command) | <n from summarize --latest> |
```

One **Tokens** number only. No Usage URL.

Before Tokens rows: run `node .cursor/hooks/token-usage-summarize.mjs --command /<this-command> --latest` in Shell. Paste Model (if printed) + Tokens (input/output/this command). Duration must be exact `Xm Ys` (never `<1m`). Model must be the real id/picker name (never `Agent`). No chat total in Benchmark. See [docs/command-rules.md](../../docs/command-rules.md) → Benchmark block.
