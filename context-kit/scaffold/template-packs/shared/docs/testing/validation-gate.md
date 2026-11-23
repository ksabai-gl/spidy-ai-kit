# AI validation gate — {{REPO_NAME}}

**Rule:** No AI PR without completing checked **Test scope** items from `/analyze-ticket`.

## Quality gate — `/quality-gate`

**Terminal-first:** print `node .cursor/scripts/run-quality-gate.mjs --base {{PR_BASE}}` → user runs it **or** says `run it` → paste output. Exit codes decide pass/fail — do not re-judge in chat. Do **not** auto-run on first reply (saves model tokens).

**Diff scope:** changed files only. Union of staged, unstaged, untracked, and commits on the branch (`git diff --name-only {{PR_BASE}}...HEAD`). Staged-only is not enough. Do not check unchanged files. Skip a check with no matching changed files and say why.

{{QUALITY_GATE_CHECKLIST}}

Re-read `{{MANIFEST_FILE}}` each run (scripts can change). If any **local** checkbox fails: report → **stop**. **Fix** only after **yes**. **Continue despite fail** only if the user says so **explicitly** (not implied by `/code-review` or `/commit pr`). Do not treat `/code-review` as a substitute. Do not open a PR unless passed **or** explicitly waived.

## Always

- [ ] `/quality-gate` (this repo’s scripts only)
- [ ] `/code-review` (findings only — separate command)
- [ ] Test scope evidence in PR

**N/A:** only after you searched this repo (`{{MANIFEST_FILE}}` + folders). Cite evidence. Do not invent a missing layer (Prettier, Sonar scanner, Veracode, e2e). Do not list extra slash commands that do not apply.

## Test scope checklist (in PR)

- [ ] Unit — path, or N/A + evidence
- [ ] Component — path, or N/A + evidence
- [ ] Integration — path, or N/A + evidence
- [ ] UI verify — manual check, or N/A + evidence
- [ ] E2e — spec path, or N/A + evidence
- [ ] Manual QA — steps, or N/A + evidence

## Flow

```
/analyze-ticket (reading → yes → plan) → (approve) /generate-code → (approve) tests → /quality-gate (report; fix after yes **or** explicit continue-despite-fail) → /code-review → /final-report → (approve) /commit push → (approve) /commit pr → CI Sonar if this repo has it
```

Unit: **{{UNIT_TEST_RUNNER}}** · E2e: **{{E2E_TEST_RUNNER}}**
