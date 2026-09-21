# Commit — {{REPO_NAME}}

**Follow** [`.cursor/commands/commit.md`](../../.cursor/commands/commit.md).

Detect the ticket key from the branch name (ask once if not found). Review `git status` / `git diff` before
writing the message: `type(TICKET-KEY): description`. Preview message + files → **stop** → commit after
**yes**. Longer timeout if this repo has a commit hook (`.husky/`, `lefthook.yml`, `.pre-commit-config.yaml`).
Does not push — that is `/push-code`.
