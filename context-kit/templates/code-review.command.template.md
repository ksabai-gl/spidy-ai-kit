# Code review — {{REPO_NAME}}

Review the current branch changes (or diff provided) against this repo's standards.

Read [`AGENTS.md`](../../AGENTS.md) and relevant `src/**/AGENTS.md`.

**Follow** [`.github/prompts/code-reviewer.prompt.md`](../../.github/prompts/code-reviewer.prompt.md).

## Checklist

- [ ] Matches AGENTS.md conventions (exports, tests, i18n, naming)
- [ ] Tests import from `'test-utils'` only
- [ ] No hard-coded UI strings (correct i18n namespaces)
- [ ] API/query changes follow TanStack Query patterns
- [ ] Stories updated for UI changes (CSF3 + MSW if applicable)
- [ ] Scope minimal — no unrelated refactors
- [ ] `/quality-gate` passed this session — do not re-run lint/test here; do not invent Prettier or `sonar-scanner`

## DoD validation (Definition of Done)

Run against the diff only. Read `sdlc.config.json` thresholds if present, else use defaults.

| # | Category | What to check | Threshold (default) |
|---|---|---|---|
| 1 | **Convention** | Matches `AGENTS.md` | — |
| 2 | **Tests** | Uses `'test-utils'`; Test scope covered | coverage ≥ **80%** on changed files |
| 3 | **i18n** | Zero hardcoded user-facing strings; correct namespace | — |
| 4 | **Accessibility** | Roles/labels intact; keyboard nav preserved | — |
| 5 | **Security** | No secrets in diff; safe input rendering; deps from allow-list | — |
| 6 | **Performance** | No N+1 fetch; no heavy sync work on render | Lighthouse ≥ **90** (if LH runs) |
| 7 | **Dependencies** | New deps justified; lockfile updated | — |
| 8 | **Scope** | Diff matches IN-SCOPE from `/analyze-ticket` | — |

Output DoD as a compact table: `# | Category | Status (✅ / ⚠️ / ❌ / N/A) | Evidence (file:line)`.
Any ❌ → overall verdict = **request changes**. Never mark N/A without evidence.

## Output

- **Summary** — approve / approve with nits / request changes
- **Findings** — severity (blocker / major / minor), file, issue, suggestion
- **Missing tests** — if any

Do not modify files unless the developer asks to implement fixes.
