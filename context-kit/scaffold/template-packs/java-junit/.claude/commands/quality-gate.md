# Quality gate — {{REPO_NAME}}

**Follow** [`.cursor/commands/quality-gate.md`](../../.cursor/commands/quality-gate.md).

**Diff scope:** changed files only — list diff first; run only in-scope checks. Read live `{{MANIFEST_FILE}}`. Report **unit** and **integration** as separate rows. No Docker = integration **skipped**, never pass.

Turn 1 = run and report, **stop**. Any failure → table + Preview of fixes, **stop**. `yes` means fix, not
waive. Do not patch `src/main/java` to go green.
