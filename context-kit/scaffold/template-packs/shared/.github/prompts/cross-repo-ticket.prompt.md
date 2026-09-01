---
mode: 'agent'
description: 'One Jira, 2+ repos: two-turn (reading, then per-repo plans after yes). No mixed patch.'
---

# Cross-repo ticket — {{REPO_NAME}}

Follow [`.cursor/commands/cross-repo-ticket.md`](../../.cursor/commands/cross-repo-ticket.md) and root [`AGENTS.md`](../../AGENTS.md).

- **Every** involved repo must be **in the workspace**. Otherwise stop and say which: add the folder, or **clone it first** if it is not on disk
- **Turn 1:** Type (Bug / Support / Story) + shared Jira + **Repos** table (named remotes + evidence). Confluence: linked page, or search **only if Jira is not enough**; **stop**. No per-repo plans.
- **Turn 2:** after **yes** — per repo: Scope contract + **Files to change** table (Repo | File | Change | Why | Depends on); merge producers first, consumers last
- Same Jira on every PR; never one Bitbucket PR for multiple remotes
- No code until each changing repo is **Ready: Yes**
- This command is **plans only** — do not generate-code, commit, or open a PR here

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md)
