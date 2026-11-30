# Testing — {{REPO_NAME}}

Test automation repo: **{{E2E_TEST_RUNNER}}**. No product code here.

| Layer | Tool | Where | Run |
|-------|------|-------|-----|
{{TESTING_LAYERS_TABLE}}

**Standards:** [testing/playwright-standards.md](./testing/playwright-standards.md)  
**Scripts (triage, rerun, impact, history, locators, coverage, preflight):** [testing/qa-scripts.md](./testing/qa-scripts.md)  
**Suites, environments, users:** [testing/qa-context.md](./testing/qa-context.md)  
**Validation gate (before PR):** [testing/validation-gate.md](./testing/validation-gate.md)  
**Token usage:** [testing/token-usage.md](./testing/token-usage.md)

## Which command?

| Need | Command |
|------|---------|
| A run failed — group and rank the failures | `/qa triage [report]` |
| Fix the failing tests after a UI change | `/qa fix` |
| Is it flaky or real? | `/qa rerun group <n>` → `yes` |
| What does my change affect? | `/qa impact` |
| New UI flow | {{GENERATE_E2E_COMMAND}} · `/generate-ui-tests` · `/qa <KEY> ui from-recording` |
| New API test | `/generate-api-tests` |
| Regression path | `/generate-regression` |

Reference: **{{REFERENCE_REPO}}**
