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

## Output

- **Summary** — approve / approve with nits / request changes
- **Findings** — severity (blocker / major / minor), file, issue, suggestion
- **Missing tests** — if any

Do not modify files unless the developer asks to implement fixes.
