---
mode: 'agent'
description: 'One Jira, 2+ repos: two-turn (reading, then per-repo plans after yes). No mixed patch.'
---

# Cross-repo ticket — {{REPO_NAME}}

Follow [`.cursor/commands/cross-repo-ticket.md`](../../.cursor/commands/cross-repo-ticket.md) and root [`AGENTS.md`](../../AGENTS.md).

- **Every** involved repo must be **in the workspace** or stop and list missing folders
- **Turn 1:** shared Jira + Confluence (linked, else search from ticket text) + repo list; **stop**. No per-repo plans. Ask URL / paste / PDF only if search fails.
- **Turn 2:** after **yes** — one Scope contract per repo; merge producers first, consumers last
- Same Jira on every PR; never one Bitbucket PR for multiple remotes
- No code until each changing repo is **Ready: Yes**
- This command is **plans only** — do not generate-code, commit, or open a PR here

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md)
