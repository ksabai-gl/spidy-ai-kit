---
mode: 'agent'
description: 'Draft and create a Conventional Commit for the current changes, with ticket-key detection from the branch name and git-hook timeout handling.'
---

# Commit — {{REPO_NAME}}

Follow [`.cursor/commands/commit.md`](../../.cursor/commands/commit.md).

Detect the ticket key from the branch name (ask once if not found). Review `git status` / `git diff` first.
Message: `type(TICKET-KEY): description`. Preview message + files → **stop** → commit after **yes**. Allow a
longer timeout if a commit hook is present (`.husky/`, `lefthook.yml`, `.pre-commit-config.yaml`). Does not
push — that is `/commit push`.
