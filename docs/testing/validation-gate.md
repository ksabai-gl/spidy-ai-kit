# AI validation gate

**Rule:** No AI PR without completing checked **Test scope** items from `/qa <KEY>` (`docs/reports/<KEY>-test-scope.md`).

## Quality gate — `/check`

**Terminal-first:** print `node <ai-kit>/scripts/run-check.mjs` (it runs `run-quality-gate.mjs --base <base>` first) → user runs it **or** says `run it` → paste output. Exit codes decide pass/fail — do not re-judge in chat. Do **not** auto-run on first reply (saves model tokens).

**Diff scope:** changed files only. Union of staged, unstaged, untracked, and commits on the branch (`git diff --name-only <base>...HEAD`). Staged-only is not enough. Do not check unchanged files. Skip a check with no matching changed files and say why.

Commands come from this repo's `package.json` (re-read it each run); a missing script is skipped, not a failure.

- [ ] Lint — `lint:changed` when present, else `lint`
- [ ] Format — a check script (`format:check`, `prettier --check`); never `--write`
- [ ] Typecheck — `tsc --noEmit` / `typecheck`
- [ ] Repo gates — `check`, `check:locators`, `check:env-requirements`, `test:unit` when present
- [ ] Tests — the repo's own script, one Playwright process, `workers=1`; clear `STLC_ONE_CASE` / `STLC_CASE_GREP` first

Re-read `package.json` each run (scripts can change). If any **local** checkbox fails: report → **stop**. **Fix** only after **yes**. **Continue despite fail** only if the user says so **explicitly** (not implied by `/verify-code` or `/ship`). Do not treat `/verify-code` as a substitute. Do not open a PR unless passed **or** explicitly waived.

## Always

- [ ] `/check` (this repo’s scripts only)
- [ ] `/verify-code` (findings only — separate command)
- [ ] Test scope evidence in PR

**N/A:** only after you searched this repo (`package.json` + folders). Cite evidence. Do not invent a missing layer (Prettier, Sonar scanner, Veracode, e2e). Do not list extra slash commands that do not apply.

## Test scope checklist (in PR)

- [ ] UI — spec path, or N/A + evidence
- [ ] API — spec path, or N/A + evidence
- [ ] E2e / regression — spec path, or N/A + evidence
- [ ] Manual QA — steps, or N/A + evidence

## Flow

```
/qa <KEY> (scope → yes) → (approve) test preview → tests → /check (report; fix after yes **or** explicit continue-despite-fail) → /verify-code → /qa report → (approve) /ship → CI Sonar if this repo has it
```

Runner: **Playwright**
