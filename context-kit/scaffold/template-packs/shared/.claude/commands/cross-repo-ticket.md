# Cross-repo ticket — {{REPO_NAME}}

**Follow** [`.cursor/commands/cross-repo-ticket.md`](../../.cursor/commands/cross-repo-ticket.md).

Plans only. Do not generate code, commit, or open a PR in this command — in **any** open folder.

Turn 1 = **Repos** table with **Local status** (open / on disk / not cloned). Not open → say add-folder or clone-first, **stop**. Wrong repo → user's correction wins; update and stop again.

Turn 2 = per repo: Scope + **Files to change** table (Repo | File | Change | Why | Depends on) + merge order. Folder not open → no rows; ask for it.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. — every involved repo must be in the workspace; do not invent missing remotes; N remotes that change → N PRs.
