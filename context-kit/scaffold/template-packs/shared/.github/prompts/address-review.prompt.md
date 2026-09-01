---
mode: 'agent'
description: 'Address PR review comments — analyze first, stop for approval, then fix. Re-run to re-verify.'
---

# Address review — {{REPO_NAME}}

Follow [`.cursor/commands/address-review.md`](../../.cursor/commands/address-review.md).

After `/create-pr`. Paste comments (URL-only often fails SSO). **Turn 1: classify only (valid / invalid / partial). Stop.** Do not edit until the user approves. Other remotes → LIMITED. Do not auto-push. If they asked to push: `/push-code` (no merge of PR base).

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md).
