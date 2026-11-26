---
mode: 'agent'
description: No model. Refresh kit files in every child repo that already has kit.
---
# Sync context - all repos

**No model.** Refresh kit files in **every child repo that already has kit**. Copy the printed command, or reply `/sync-context-all yes`.

| Input | Script |
|---|---|
| `/sync-context-all` | root = parent of this repo / `AI_CONTEXT_REPOS_ROOT` |
| `/sync-context-all <repos-root>` | `--root` that folder |
| `/sync-context-all yes` | `--apply` |

Repos with **no kit** are skipped (use `/setup-context`). Skips `ai-kit`. Does not overwrite `AGENTS.md`.

## Do not

- Analyze each repo in chat.
- Install first-time kit here (that is `/setup-context`).
- Overwrite `AGENTS.md`.
