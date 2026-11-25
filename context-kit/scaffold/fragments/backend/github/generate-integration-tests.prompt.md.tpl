---
mode: 'agent'
description: 'Backend {{COPILOT_STACK_LABEL}} - generate-integration-tests. No UI steps.'
---
# Generate integration tests - {{REPO_NAME}}

No separate integration runner in this pack.

If the plan named a test against a real dependency, put it next to the existing tests and run `{{UNIT_TEST_CMD}}`.

Do not add MSW, React Testing Library, or a browser. Do not change production code to make a test pass. Preview, then wait for yes.
