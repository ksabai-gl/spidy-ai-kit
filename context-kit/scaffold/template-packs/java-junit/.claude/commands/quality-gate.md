# Quality gate — {{REPO_NAME}}

**Follow** [`.cursor/commands/quality-gate.md`](../../.cursor/commands/quality-gate.md).

Read live `{{MANIFEST_FILE}}` — do not hardcode goals or tasks, and never suggest `yarn` / `npm` (no
`package.json` here). Report **unit** (`{{UNIT_TEST_CMD}}`) and **integration** (`{{INTEGRATION_TEST_CMD}}`) as
separate rows. No Docker means integration is **skipped**, never pass.

Turn 1 = run and report, **stop**. Any failure → table + Preview of fixes, **stop**. `yes` means fix, not
waive. Do not patch `src/main/java` to go green.
