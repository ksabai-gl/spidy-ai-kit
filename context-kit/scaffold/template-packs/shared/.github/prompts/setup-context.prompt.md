---
mode: 'agent'
description: 'No model. List child repos and print the kit install command.'
---

# Setup context - {{REPO_NAME}}

**No model.** Copy `node .cursor/scripts/run-setup-context.mjs`, or reply `/setup-context yes`.

Lists child repos under the root. **yes** installs kit only where there is no kit yet. Does not overwrite `AGENTS.md`.

`/setup-context <repos-root>` adds `--root`. Default root is the parent of `ai-kit` (or `AI_CONTEXT_REPOS_ROOT`). One repo refresh is `/sync-context`.
