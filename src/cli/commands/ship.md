---
description: Commit, push, and open the pull request in one script. Never merges. No model.
---

# Ship

## Script first

Every step is a script (`run-commit.mjs`, `run-push.mjs`, `run-create-pr.mjs`). `check-rules.mjs --staged` runs before the commit and blocks on new violations. The model is used only for `/ship address`.

**No model.** Commit → push → open the pull request, in one go. Runs the commit, push and PR scripts in order.

| You type         | What happens                                                                                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/ship`          | Preview: commit message, Will commit / Will leave out, the checks the repo already has, and the PR title and description. Changes nothing                               |
| `/ship yes`      | Commit, then push, then open the PR (GitHub, from `origin`). If the branch already has an open PR, it says so and leaves it as it is. Stops at the first failure        |
| `/ship address`  | Agent looks at the failure only                                                                                                                                         |
| `/ship comments` | Reads the open review comments on this branch's PR (GitHub) into `docs/reports/<TICKET>-review-comments.md`. Never replies or resolves. Then `/qa fix` to preview fixes |

It never merges, never force-pushes, never pushes from `<base>`, and leaves out kit files, `docs/reports/`, and secrets. A person reviews and merges.

The PR description is written from the plan, the changed files and the last `/check` results (gate, review score, tests, impact) — shown in the preview first. Missing results say "not run"; results from another branch, or older than the files they checked, say "stale" — re-run `/check`.

Each script also runs alone: `run-commit.mjs`, `run-push.mjs`, `run-create-pr.mjs` in `<ai-kit>/scripts/`.

Next: none — the PR is open.
