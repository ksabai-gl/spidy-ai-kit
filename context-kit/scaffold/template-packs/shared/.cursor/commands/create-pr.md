# Create PR — {{REPO_NAME}}

Open **one** Bitbucket pull request: **feature branch → `{{PR_BASE}}`**.

**Chat:** Title, 5-line body, files in vs out. Then stop. No long PR essay.

**Do not merge.** Not `origin/{{PR_BASE}}` into the feature branch. Not the PR into `{{PR_BASE}}`. Creating the PR is not completing it.

Bitbucket: **{{BITBUCKET_PROJECT}}** / **{{BITBUCKET_REPO}}** · Host: `https://bb.icimslabs.net`

Include **AI validation** from [validation-gate.md](../../docs/testing/validation-gate.md).

**Quality gate:** `/quality-gate` this session must have **passed** or the user **explicitly** waived. Failed gate + `/create-pr` is not a waive. List waived failures in the PR body. Do not invent `sonar-scanner`. `/code-review` is separate.

If the current branch mixes ticket files + kit/docs commits: **propose** a new `feat/<TICKET>-…` from `{{PR_BASE}}` with ticket-only files. Do **not** create it until they say yes.

## HARD GATE

Print the Preview (title, target `{{PR_BASE}}`, **files in this PR** vs **files left out**) → **stop**.

Create the Bitbucket PR only after **yes / apply / go**. The user can change title/body/scope **now**.

## After yes — create the PR (no merge)

1. Confirm branch is **not** `{{PR_BASE}}`.
2. Confirm the branch is on `origin` (`git status -sb` shows `origin/…`). If not: **stop** and tell them to run **`/push-code`** first.
3. **Do not** `git merge origin/{{PR_BASE}}`. **Do not** merge/decline the PR.
4. Create the PR with Bitbucket Server REST (not `gh pr create`):

```powershell
# Requires BITBUCKET_TOKEN in the Cursor terminal env (see MCP setup PDF).
$project = "{{BITBUCKET_PROJECT}}"
$repo = "{{BITBUCKET_REPO}}"
$base = "{{PR_BASE}}"
$branch = (git branch --show-current).Trim()
if ($branch -eq $base) { throw "Refuse: on $base. Use a feature branch." }
if (-not $env:BITBUCKET_TOKEN) { throw "BITBUCKET_TOKEN not set. Do not put it in the Jira MCP." }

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
  -Uri "https://bb.icimslabs.net/rest/api/1.0/projects/$project/repos/$repo/pull-requests" `
  -Headers @{ Authorization = "Bearer $env:BITBUCKET_TOKEN"; "Content-Type" = "application/json" } `
  -Body $payload
$pr.links.self[0].href
```

5. If `BITBUCKET_TOKEN` is missing: try GitLens Bitbucket `pull_request_create` (same source/target). If that also fails, print this URL and **stop** — do not fake a PR:

`https://bb.icimslabs.net/projects/{{BITBUCKET_PROJECT}}/repos/{{BITBUCKET_REPO}}/pull-requests?create&sourceBranch=refs/heads/<branch>`

6. Return the PR URL. Do **not** click Merge.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md). N/A in the PR body only with evidence. Do not invent CI jobs. Do not `gh pr create` for Bitbucket.
