# Testing — {{REPO_NAME}}

| Layer | Tool | Where | Run |
|-------|------|-------|-----|
{{TESTING_LAYERS_TABLE}}

**Validation gate (before PR):** [testing/validation-gate.md](./testing/validation-gate.md)  
**Quality report (after test commands / `/final-report`):** [testing/quality-report.md](./testing/quality-report.md)  
**Token usage (per command):** [testing/token-usage.md](./testing/token-usage.md)  
**Ticket plan handoff (fresh chat):** [testing/ticket-plan.md](./testing/ticket-plan.md)

## Docs

- [testing/vitest.md](./testing/vitest.md) — unit vs integration ({{UNIT_TEST_RUNNER}})
- E2e doc — see pack-specific file if present

## Which command? (do not mix)

| Type | Means | Command |
|------|--------|---------|
| **Unit** | Hook / util / one function | `/generate-unit-tests` |
| **Integration** | Component + provider + MSW | `/generate-integration-tests` |
| **E2e / automation** | Browser user flow | {{GENERATE_E2E_COMMAND}} |

## AI commands

| Command | Use |
|---------|-----|
| `/generate-unit-tests` | Unit only |
| `/generate-integration-tests` | Integration only |
| {{GENERATE_E2E_COMMAND}} | E2e / automation |

Reference repo: **{{REFERENCE_REPO}}**
