---
mode: 'agent'
description: 'Run this JVM repo declared build checks and report pass/fail. Separate unit from integration. No Docker means skipped, not passing.'
---

# Quality gate — {{REPO_NAME}}

Follow [`.cursor/commands/quality-gate.md`](../../.cursor/commands/quality-gate.md).

**Analyze first:** list `git diff --name-only {{PR_BASE}}...HEAD` — run only in-scope declared plugins/goals/tasks. Do not invent Spotless, Checkstyle, JaCoCo, `sonar-scanner`, or Veracode. No `package.json` — never suggest `yarn` or `npm`.

Report **unit** (`{{UNIT_TEST_CMD}}`) and **integration** (`{{INTEGRATION_TEST_CMD}}`) as separate rows.
Testcontainers needs Docker — without it, integration is **skipped**, never **pass**.

Turn 1 = run and report, then **stop**. On failure: table + Preview of proposed fixes, then **stop**.
`yes` means fix, not waive. Keep product failures in the report.
