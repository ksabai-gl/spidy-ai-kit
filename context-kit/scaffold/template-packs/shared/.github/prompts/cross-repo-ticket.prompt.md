---
mode: 'agent'
description: 'One Jira, 2+ repos: one plan per repo, N PRs, producers first. No mixed patch.'
---

# Cross-repo ticket — {{REPO_NAME}}

Follow [`.cursor/commands/cross-repo-ticket.md`](../../.cursor/commands/cross-repo-ticket.md) and root [`AGENTS.md`](../../AGENTS.md).

- **Every** involved repo must be **in the workspace** or stop and list missing folders
- One Scope contract per repo; merge producers first, consumers last
- Same Jira on every PR; never one Bitbucket PR for multiple remotes
- No code until each changing repo is **Ready: Yes**
- This command is **plans only** — do not generate-code, commit, or open a PR here

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md)
