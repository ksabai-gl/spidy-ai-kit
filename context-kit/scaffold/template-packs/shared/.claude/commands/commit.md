---
description: Commit
---

# Commit — {{REPO_NAME}}

Bare `/commit` asks what to do and does not call the model. Reply `/commit commit`, `/commit push`, `/commit pr`, or `/commit all`. That reply previews. Add `yes` to apply (`/commit commit yes`). `all` commits, then pushes, then opens the PR, and stops if one fails. Push runs only when a commit is already there. The PR runs only when the branch is already on the remote. `/commit address` starts the agent only after a script fails.

The commit script does not run tests or build, and it does not push by itself. It reads the repo manifest and runs the checks that language already has. A missing check prints a copy-paste install command, or the user skips. The script does not install anything. A failed check does not commit.

Draft and create a Conventional Commit for the currently staged/unstaged changes in this repo.

**Chat:** one Preview (message + files), then the commit result. No essay.

## 1. Identify the ticket

- Check the current branch name for a ticket key (e.g. `feature/ABC-123-...`, `ABC-123/...`).
- Found → confirm it in the Preview. Not found → ask the user for the ticket key once, or `none` for a
  ticket-less commit. Do not invent a key.

## 2. Review the diff (required before writing the message)

```bash
git status
git diff --staged
git diff
```

Use the actual changed files/hunks — do not describe a change you have not read.

## 3. Write the message

`type(TICKET-KEY): short description` — types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.
No ticket → `type: short description`. Add a body only if the change needs explaining beyond the summary
line.

## 4. Preview — stopping until you say yes

```
## Preview — stopping until you say yes

**Commit message**
type(TICKET-KEY): description

**Will stage / commit**
| File | Why |

**Will leave unstaged**
| File | Why |
```

Do not stage files the user did not intend to commit (stray `.md`, kit/context files, secrets — see
[docs/command-rules.md](../../docs/command-rules.md)).

## 5. Commit (only after yes)

```bash
git add <approved files>
git commit -m "type(TICKET-KEY): description"
```

If this repo has a commit hook (`.husky/`, `lefthook.yml`, `.pre-commit-config.yaml`, or a `"prepare"`
script using `husky`), allow it a longer timeout (up to 5–10 minutes) before assuming it hung, and check
`git status` / `git log -1` before retrying rather than committing twice. Use `--no-verify` **only** if the
user explicitly asked to skip hooks.

Report the commit hash and files committed. Do **not** `git push` here — that is `/commit push`.

## Benchmark

```
## Benchmark — /commit
| Metric          | Value |
|------------------|-------|
| Files committed  | <count> |
| Started          | yyyy-MM-dd HH:mm:ss |
| Ended            | yyyy-MM-dd HH:mm:ss |
| Duration         | Xm Ys |
```

Next: `/commit push` — push this feature branch.
