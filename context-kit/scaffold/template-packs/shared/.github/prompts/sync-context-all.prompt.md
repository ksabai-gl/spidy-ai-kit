---
mode: 'agent'
description: 'No model. Refresh kit files in every child repo that already has kit.'
---

# Sync context all - {{REPO_NAME}}

**No model.** Copy `node .cursor/scripts/run-sync-context-all.mjs`, or reply `/sync-context-all yes`.

`/sync-context-all <repos-root>` sets `--root`. Default root is the parent of `ai-kit` (or `AI_CONTEXT_REPOS_ROOT`). Repos with no kit are skipped. Does not overwrite `AGENTS.md`.
