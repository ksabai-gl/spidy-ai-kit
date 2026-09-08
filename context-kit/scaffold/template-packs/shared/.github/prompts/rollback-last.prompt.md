---
mode: 'agent'
description: 'Undo the file changes from the most recent /generate-code apply. Preview → yes → revert.'
---

# Rollback last — {{REPO_NAME}}

Follow [`.cursor/commands/rollback-last.md`](../../.cursor/commands/rollback-last.md) and [`docs/command-rules.md`](../../docs/command-rules.md).

- **Turn 1:** `Will revert` + `Will keep` tables. Stop.
- **Turn 2 (after `yes`):** `git checkout HEAD -- <file>` for edits; delete untracked new files. Never `reset --hard`, `clean -fd`, or force-push.
- **Turn 3:** Reverted table + one `Next` line.
- Never touch `.git/`, remote refs, or stash.
