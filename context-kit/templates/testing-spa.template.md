# Testing context template — SPA (QA + dev)

Copy/adapt when bootstrapping testing docs in an SPA repo with Vitest + Playwright.

## Files to add

| File | Purpose |
|------|---------|
| `docs/testing.md` | Test pyramid, which tool when, QA checklist |
| `docs/testing/vitest.md` | Unit/component/integration (Vitest + MSW) |
| `docs/testing/playwright.md` | Subsystem/functional (Playwright POM) |
| `src/test-utils/AGENTS.md` | Vitest/MSW rules (often already exists) |
| `test/AGENTS.md` | Playwright POM rules |
| `.cursor/commands/generate-e2e-tests.md` | Playwright generator command |
| `.github/prompts/e2e-test-generator.prompt.md` | Playwright generator prompt |

## Commands

| Command | Layer |
|---------|-------|
| `/generate-unit-tests` | Unit — Vitest hooks/utils (`src/`) |
| `/generate-integration-tests` | Integration — Vitest + MSW (`src/`) |
| `/generate-e2e-tests` | E2e / automation — Playwright (`test/`) |
| `/analyze-ticket` | Must include **Test scope** checklist |
| `/create-pr` | Must include **AI validation** section |

## Validation gate (team rule)

See `docs/testing/validation-gate.md` — mandatory before every AI-assisted PR.

## analyze-ticket test scope block

```markdown
### Test scope
- [ ] Unit / hooks → `/generate-unit-tests` (only if this ticket changed a hook/util)
- [ ] Integration / component + MSW → `/generate-integration-tests` (only if this ticket changed wired UI)
- [ ] Subsystem/e2e → `/generate-e2e-tests` **only if** this repo has Playwright (`package.json` + `test/`)
- [ ] Manual QA
```

## Reference repo

See a **similar SPA in your org** with full Playwright + validation gate setup.
