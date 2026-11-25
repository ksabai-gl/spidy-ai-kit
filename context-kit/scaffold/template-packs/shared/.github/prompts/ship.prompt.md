---
mode: 'agent'
description: Commit, push, and open the pull request in one script. Never merges. No model.
---

# Ship - {{REPO_NAME}}

**No model.** Commit -> push -> open the pull request, in one go. Same scripts as `/commit all`.

| You type | What happens |
|---|---|
| `/ship` | Preview: commit message, Will commit / Will leave out, and the checks the repo already has |
| `/ship yes` | Commit, then push, then open the PR (GitHub or Bitbucket, from `origin`). Stops at the first failure |
| `/ship address` | Agent looks at the failure only |

It never merges, never force-pushes, never pushes from `{{PR_BASE}}`, and leaves out kit files, `docs/reports/`, and secrets. A person reviews and merges.

Same as `/commit commit` -> `/commit push` -> `/commit pr`, which still work one by one.

Next: none - the PR is open.
