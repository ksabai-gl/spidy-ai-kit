---
mode: agent
description: 'Configure Jira/Bitbucket PATs on this machine (~/.ai-kit/). IDE-neutral.'
---

# Setup integrations

**No model.** From repo root:

```powershell
node tools/ai-kit/setup-integrations.mjs --all --interactive --verify
node tools/ai-kit/setup-integrations.mjs --verify
```

See [integrations-transport.md](../../docs/integrations-transport.md). Not `context-kit/scripts/` (ai-kit clone only).
