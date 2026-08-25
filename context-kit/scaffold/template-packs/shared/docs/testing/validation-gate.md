# AI validation gate — {{REPO_NAME}}

**Rule:** No AI PR without completing checked **Test scope** items from `/analyze-ticket`.

## Always

- [ ] `yarn lint` / test / build (or repo equivalent)
- [ ] `/code-review`
- [ ] Test scope evidence in PR

**N/A:** only after you searched this repo (`package.json` + folders). Cite evidence. Do not invent a missing layer. Do not list extra slash commands that do not apply.

## Test scope checklist (in PR)

- [ ] Unit — path, or N/A + evidence
- [ ] Component — path, or N/A + evidence
- [ ] Integration — path, or N/A + evidence
- [ ] UI verify — verify-ui or manual, or N/A + evidence
- [ ] E2e — spec path, or N/A + evidence
- [ ] Manual QA — steps, or N/A + evidence

## Flow

```
/analyze-ticket (reading → yes → plan) → (approve) /generate-code → (approve) /generate-unit-tests → (approve) /generate-integration-tests → /code-review → /final-report → (approve) /create-pr → /address-review (analyze; approve before fix; re-run to re-verify)
```

Unit: **{{UNIT_TEST_RUNNER}}** · E2e: **{{E2E_TEST_RUNNER}}**
