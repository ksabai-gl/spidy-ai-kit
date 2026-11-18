---
description: Commit
---

# Commit — {{REPO_NAME}}

Bare `/commit` runs `node .cursor/scripts/run-commit.mjs` in the hook (lint, format, typecheck, and the file list). No model, and nothing is committed. Reply `/commit yes` and the hook runs it with `--apply`, committing only the Will commit files. `/commit address` starts the agent only after that script fails. The script does not run tests or build, and it does not push. It reads the repo manifest — `package.json`, `pom.xml`, Gradle, `go.mod`, `Cargo.toml`, `pyproject.toml`, a `.csproj`, `composer.json`, `Gemfile`, or `Makefile` — and runs the checks that language already has. A missing check prints a copy-paste install command for that language, or the user skips. The script does not install anything. It asks for TypeScript only when the repo already has TypeScript. A failed check does not commit.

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

Report the commit hash and files committed. Do **not** `git push` here — that is `/push-code`.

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

Next: `/push-code` — push this feature branch.
