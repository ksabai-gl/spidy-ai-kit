---
mode: 'agent'
description: Commit, push, and open the pull request in one script. Never merges. No model.
---

# Ship - {{REPO_NAME}}

**No model.** Commit -> push -> open the pull request, in one go. Same scripts as `/commit all`.

| You type | What happens |
|---|---|
| `/ship` | Preview: commit message, Will commit / Will leave out, the checks the repo already has, and the PR title and description. Changes nothing |
| `/ship yes` | Commit, then push, then open the PR (GitHub or Bitbucket, from `origin`). If the branch already has an open PR, it says so and leaves it as it is. Stops at the first failure |
| `/ship address` | Agent looks at the failure only |
| `/ship comments` | Reads the open review comments on this branch's PR (GitHub or Bitbucket) into `docs/reports/<TICKET>-review-comments.md`. Never replies or resolves. Then `/ticket <TICKET> review` |

It never merges, never force-pushes, never pushes from `{{PR_BASE}}`, and leaves out kit files, `docs/reports/`, and secrets. A person reviews and merges.

The PR description is written from the plan, the changed files and the last `/check` results (gate, review score, tests, impact) - shown in the preview first. Missing results say "not run"; results from another branch, or older than the files they checked, say "stale" - re-run `/check`.

Same as `/commit commit` -> `/commit push` -> `/commit pr`, which still work one by one.

Next: none - the PR is open.
