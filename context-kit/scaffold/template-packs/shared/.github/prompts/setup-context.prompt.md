---
mode: 'agent'
description: No model. List child repos and print the kit install command.
---
# Setup context - {{REPO_NAME}}

**No model.** Hook prints a command. Copy it, or reply `/setup-context yes` to run the script.

## What it does

Lists **child repos** under the root (sibling of `ai-kit`, or `AI_CONTEXT_REPOS_ROOT`). Prints the install command. **yes** installs kit files only on repos that have **no kit yet**. Does not overwrite `AGENTS.md`.

| Input | Script |
|---|---|
| `/setup-context` | `node .cursor/scripts/run-setup-context.mjs` (root = parent of `ai-kit`, or `AI_CONTEXT_REPOS_ROOT`) |
| `/setup-context <repos-root>` | same + `--root <repos-root>` |
| `/setup-context yes` | same + `--apply` |

One repo only: `/sync-context <repo-path>` (refresh) or add `--repo` on the printed line.

**Multi-root workspaces (2+ folders):** pass `<repos-root>` or `/sync-context <repo-path>` with a full path - never guess the target.

The script resolves the kit (`AI_KIT_PATH` -> `.ai-kit.json` -> sibling scan for `context-kit/scaffold/scaffold-ai-context.mjs`), prints a status table (commands, Copilot prompts, Claude commands, **token hooks**: `.cursor/hooks.json`, `.claude/settings.json`, `.github/hooks/token-usage.json`), then installs. It does **not** invent absolute kit paths (no hardcoded `C:\ICIMS\ai-kit`).

If another `/command` failed because kit files were missing, after setup ask before re-running it - do not auto-run or freehand the original command.

## Do not

- Analyze the kit or product source in chat.
- Invent a kit path. Script resolves `AI_KIT_PATH` / `.ai-kit.json` / sibling `ai-kit`.
- Overwrite `AGENTS.md`.
- Freehand another `/command` after setup without asking to re-run it.
