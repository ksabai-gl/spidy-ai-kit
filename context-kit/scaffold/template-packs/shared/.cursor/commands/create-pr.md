# Create PR — {{REPO_NAME}}

PR base: **`{{PR_BASE}}`** · Bitbucket: **{{BITBUCKET_PROJECT}}** / **{{BITBUCKET_REPO}}**

Include **AI validation** section from [validation-gate.md](../../docs/testing/validation-gate.md).

**Quality gate:** this PR requires `/quality-gate` this session. If it **failed**, do **not** open the PR unless the user **explicitly** waived (“continue anyway” / “proceed with failures”). A failed gate + `/create-pr` is **not** a waive. List waived failures in the PR body. If the gate was skipped, **stop**. SonarQube = **CI after push** if this repo has it — do not invent `sonar-scanner`. `/code-review` is separate (findings, not scripts).

Follow **{{REFERENCE_REPO}}** create-pr prompt for full template.

**HARD GATE:** Show branch, title, and PR body draft → **stop**. Create a branch, commit, push, or open the PR only after **yes / apply / go**.

If the current branch mixes ticket files + kit/docs commits: **propose** a new `feat/<TICKET>-…` from `{{PR_BASE}}` with ticket-only files. Do **not** create it until the user says yes.

## After approval — sync, then push, then PR

Follow **Git sync** in [docs/command-rules.md](../../docs/command-rules.md). Do this **before** `git push` and **before** opening the Bitbucket PR:

1. `git fetch origin`
2. If this branch is on the remote: `git pull --ff-only`
3. `git merge origin/{{PR_BASE}}`
4. Conflicts → **stop**, list files, do not push, do not open the PR
5. `git push` (no `--force`)
6. Open the Bitbucket PR (not `gh pr create`)

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — N/A in the PR body only with evidence from this repo. Do not invent CI jobs or extra commands. Do not `gh pr create` for Bitbucket.
