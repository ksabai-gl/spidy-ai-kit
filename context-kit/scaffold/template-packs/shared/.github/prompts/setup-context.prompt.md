---
mode: 'agent'
description: 'No model. List child repos and print the kit install command.'
---

# Setup context - {{REPO_NAME}}

**No model.** Copy `node .cursor/scripts/run-setup-context.mjs`, or reply `/setup-context yes`.

Lists child repos under the root. **yes** installs kit only where there is no kit yet. Does not overwrite `AGENTS.md`.

`/setup-context <repos-root>` adds `--root`. Default root is the parent of `ai-kit` (or `AI_CONTEXT_REPOS_ROOT`). One repo refresh is `/sync-context`.

**Multi-root:** pass a full `<repos-root>` or use `/sync-context <repo-path>` — never guess.

The script resolves the kit (`AI_KIT_PATH` / `.ai-kit.json` / sibling `ai-kit`), prints status (including token hooks: `.cursor/hooks.json`, `.claude/settings.json`, `.github/hooks/token-usage.json`), then installs. No hardcoded kit paths.

If setup ran because another `/command` was missing kit files, ask before re-running that command — do not freehand it.
