---
mode: 'agent'
description: 'Backend {{COPILOT_STACK_LABEL}} - generate-unit-tests. This repo only. No UI steps.'
---
# Generate unit tests - {{REPO_NAME}}

{{UNIT_TEST_INTRO}}

Preview the test files -> stop -> write only after yes. Do not change production code to make a test pass.

Collect hooks, utils, and pure functions from all of these. A file does not need a commit.

- Uncommitted and untracked: `git diff --name-only`, `git diff --name-only --cached`, `git status --short`
- Branch commits: `git diff --name-only {{PR_BASE}}...HEAD`
- `docs/reports/<TICKET>-plan.md` Files column
- `docs/reports/<TICKET>-test-scope.md` when that file exists

Read at most 5 production files. If none of those paths are unit-testable, say what you checked, print Next, and stop.

On the preview, print only this table. Show each test file once. Leave the File cell empty on the rows under it. One case per row, at most 5. When the file changes, write the new path once. Do not paste test code, snippets, or the function body. Then print the two lines and stop. Write only after yes.

| File | Case |
|---|---|
| test path | first case |
| | next case |

Reply yes to write the unit test.
Next: /quality-gate

Use `Next: /generate-integration-tests` when a component or provider changed. `yes` writes the test. Next is the step after that.

After the write, print these lines. Every finished reply ends with Next, including after yes.

```
Run:
node .cursor/scripts/run-tests.mjs --files <each new test path>

Next: /quality-gate
```
