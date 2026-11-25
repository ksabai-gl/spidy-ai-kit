---
mode: 'agent'
description: Install, connect, and refresh the kit. No model.
---

# Setup - {{REPO_NAME}}

**No model.** One entry point for the one-time and refresh steps.

| You type | Same as |
|---|---|
| `/setup` | prints this menu |
| `/setup integrations` · `/setup integrations yes` | `/setup-integrations` - Jira, Confluence, GitHub, Bitbucket tokens in `~/.ai-kit/` |
| `/setup context` · `/setup context yes` | `/setup-context` - install the kit in child repos that have none |
| `/setup sync <repo>` · `... yes` | `/sync-context` - refresh one repo |
| `/setup sync-all` · `... yes` | `/sync-context-all` - refresh every repo that has the kit |

Bare form prints the command to copy. `yes` runs it in the hook. None of them overwrite `AGENTS.md`.
