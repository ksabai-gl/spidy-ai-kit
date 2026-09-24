# Setup context — {{REPO_NAME}}

**No model.** Hook prints a command. Copy it, or reply `/setup-context yes` to run the script.

## What it does

Lists **child repos** under the root (sibling of `ai-kit`, or `AI_CONTEXT_REPOS_ROOT`). Prints the install command. **yes** installs kit files only on repos that have **no kit yet**. Does not overwrite `AGENTS.md`.

| Input | Script |
|---|---|
| `/setup-context` | `node .cursor/scripts/run-setup-context.mjs` (root = parent of `ai-kit`, or `AI_CONTEXT_REPOS_ROOT`) |
| `/setup-context <repos-root>` | same + `--root <repos-root>` |
| `/setup-context yes` | same + `--apply` |

One repo only: `/sync-context <repo-path>` (refresh) or add `--repo` on the printed line.

## Do not

- Analyze the kit or product source in chat.
- Invent a kit path. Script resolves `AI_KIT_PATH` / `.ai-kit.json` / sibling `ai-kit`.
- Overwrite `AGENTS.md`.
