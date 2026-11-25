---
mode: 'agent'
description: Configure Jira/Bitbucket PATs on this machine (~/.ai-kit/). IDE-neutral.
---
# Setup integrations - {{REPO_NAME}}

**No model.** Configures Jira / Confluence / Bitbucket PATs on your machine (`~/.ai-kit/`). **Not** stored in this repo.

## Command (from this repo root)

```powershell
node tools/ai-kit/setup-integrations.mjs --all --interactive --verify
node tools/ai-kit/setup-integrations.mjs --verify
```

Or hook: `/setup-integrations` -> copy command; `/setup-integrations yes` runs `--all --interactive --verify`; `/setup-integrations verify yes` runs `--verify` only.

## Wrong path (MODULE_NOT_FOUND)

| Wrong | Why |
|-------|-----|
| `node context-kit/scripts/...` | `context-kit/` exists only in the **ai-kit clone** |
| Using only `.cursor/scripts/` in docs | Prefer **`tools/ai-kit/`** - same scripts, all IDEs |

## After setup

```powershell
. $HOME\.ai-kit\load-integrations.ps1
```

See [docs/integrations-transport.md](../../docs/integrations-transport.md).
