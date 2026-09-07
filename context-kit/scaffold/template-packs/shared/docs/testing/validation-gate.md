# AI validation gate â€” {{REPO_NAME}}

**Rule:** No AI PR without completing checked **Test scope** items from `/analyze-ticket`.

## Quality gate â€” `/quality-gate`

**Diff scope:** checks apply to **added/modified files only** (`git diff --name-only {{PR_BASE}}...HEAD`). Skip layers with no changed inputs. Do not fail or fix issues outside the diff.

{{QUALITY_GATE_CHECKLIST}}

Re-read `{{MANIFEST_FILE}}` each run (scripts can change). If any **local** checkbox fails: report â†’ **stop**. **Fix** only after **yes**. **Continue despite fail** only if the user says so **explicitly** (not implied by `/code-review` or `/create-pr`). Do not treat `/code-review` as a substitute. Do not open a PR unless passed **or** explicitly waived.

## Always

- [ ] `/quality-gate` (this repoâ€™s scripts only)
- [ ] `/code-review` (findings only â€” separate command)
- [ ] Test scope evidence in PR

**N/A:** only after you searched this repo (`{{MANIFEST_FILE}}` + folders). Cite evidence. Do not invent a missing layer (Prettier, Sonar scanner, Veracode, e2e). Do not list extra slash commands that do not apply.

## Test scope checklist (in PR)

- [ ] Unit â€” path, or N/A + evidence
- [ ] Component â€” path, or N/A + evidence
- [ ] Integration â€” path, or N/A + evidence
- [ ] UI verify â€” verify-ui or manual, or N/A + evidence
- [ ] E2e â€” spec path, or N/A + evidence
- [ ] Manual QA â€” steps, or N/A + evidence

## Flow

```
/analyze-ticket (reading â†’ yes â†’ plan) â†’ (approve) /generate-code â†’ (approve) tests â†’ /quality-gate (report; fix after yes **or** explicit continue-despite-fail) â†’ /code-review â†’ /final-report â†’ (approve) /push-code â†’ (approve) /create-pr â†’ CI Sonar if this repo has it â†’ /address-review
```

Unit: **{{UNIT_TEST_RUNNER}}** Â· E2e: **{{E2E_TEST_RUNNER}}**
