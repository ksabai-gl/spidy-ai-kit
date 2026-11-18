---
description: Create PR
---

# Create PR — {{REPO_NAME}}

Bare `/create-pr` does not call the model. Copy `node .cursor/scripts/run-create-pr.mjs`, or reply `/create-pr yes` and the hook runs it with `--apply`. `/create-pr address` starts the agent only after that script fails. `--apply` needs `BITBUCKET_TOKEN`. Host / project / repo come from env when set, otherwise from `git remote origin`. This command does not merge.

Open **one** Bitbucket pull request: **feature branch → chosen base**.

**Chat:** Title, 5-line body, files in vs out. Then stop. No long PR essay.

**Do not merge.** Not `origin/<base>` into the feature branch. Not the PR into `<base>`. Creating the PR is not completing it.

## Turn 1 — Pick base (one question)

If the branch name starts with `hotfix/` → default base = **`master`** (or `main`).
Else → default base = **`{{PR_BASE}}`**.

Ask **one** question, then stop:

> Base branch for this PR? `A) {{PR_BASE}} (normal)` / `B) master (hotfix)` / `value` (custom)

After the answer, use that as `$base` in the Preview and REST call below. Never assume — if the user did not answer, stop.

### Hotfix rules (base = `master` / `main`)

- Branch must start with `hotfix/` (or ask user to rename).
- After merge, the developer **manually** back-merges `master` → `{{PR_BASE}}`. Do **not** open that second PR.
- Same HARD GATE, same "no merge" rule.

Bitbucket: **{{BITBUCKET_PROJECT}}** / **{{BITBUCKET_REPO}}** · Host: `{{BITBUCKET_HOST}}`

Include **AI validation** from [validation-gate.md](../../docs/testing/validation-gate.md).

**Quality gate:** `/quality-gate` this session must have **passed** or the user **explicitly** waived. Failed gate + `/create-pr` is not a waive. List waived failures in the PR body. Do not invent `sonar-scanner`. `/code-review` is separate.

If the current branch mixes ticket files + kit/docs commits: **propose** a new `feat/<TICKET>-…` (or `hotfix/<TICKET>-…`) from the chosen base with ticket-only files. Do **not** create it until they say yes.

## HARD GATE

Print the Preview (title, **target base** from Turn 1, **files in this PR** vs **files left out**) → **stop**.

Create the Bitbucket PR only after **yes / apply / go**. The user can change title/body/scope/base **now**.

## After yes — create the PR (no merge)

1. Confirm branch is **not** the chosen base (`{{PR_BASE}}` / `master` / custom).
2. Confirm the branch is on `origin` (`git status -sb` shows `origin/…`). If not: **stop** and tell them to run **`/push-code`** first.
3. **Do not** `git merge origin/<base>`. **Do not** merge/decline the PR.
4. Create the PR with Bitbucket Server REST (not `gh pr create`):

```powershell
# Requires BITBUCKET_HOST and BITBUCKET_TOKEN in the Cursor terminal env (see MCP setup PDF).
$bbHost = "{{BITBUCKET_HOST}}".TrimEnd('/')
$project = "{{BITBUCKET_PROJECT}}"
$repo = "{{BITBUCKET_REPO}}"
$base = "<from Turn 1 answer: {{PR_BASE}} | master | custom>"
$branch = (git branch --show-current).Trim()
if ($branch -eq $base) { throw "Refuse: on $base. Use a feature branch." }
if (-not $env:BITBUCKET_TOKEN) { throw "BITBUCKET_TOKEN not set. Do not put it in the Jira MCP." }
# Host / project / repo: prefer env; else parse from git remote origin (cloned repo).

$title = "<draft title>"
$description = @"
<draft body: Summary, Scope, Test plan, Risk, AI validation>
"@

$payload = @{
  title = $title
  description = $description
  fromRef = @{
    id = "refs/heads/$branch"
    repository = @{ slug = $repo; project = @{ key = $project } }
  }
  toRef = @{
    id = "refs/heads/$base"
    repository = @{ slug = $repo; project = @{ key = $project } }
  }
} | ConvertTo-Json -Depth 8

$pr = Invoke-RestMethod -Method Post `
  -Uri "$bbHost/rest/api/1.0/projects/$project/repos/$repo/pull-requests" `
  -Headers @{ Authorization = "Bearer $env:BITBUCKET_TOKEN"; "Content-Type" = "application/json" } `
  -Body $payload
$pr.links.self[0].href
```

5. If `BITBUCKET_TOKEN` is missing: try GitLens Bitbucket `pull_request_create` (same source/target). If that also fails, print this URL and **stop** — do not fake a PR:

`{{BITBUCKET_HOST}}/projects/{{BITBUCKET_PROJECT}}/repos/{{BITBUCKET_REPO}}/pull-requests?create&sourceBranch=refs/heads/<branch>`

6. Return the PR URL. Do **not** click Merge.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. N/A in the PR body only with evidence. Do not invent CI jobs. Do not `gh pr create` for Bitbucket.
