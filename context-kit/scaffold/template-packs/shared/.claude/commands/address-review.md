---
description: Address review
---

# Address review — {{REPO_NAME}}

Use **after `/create-pr`** when reviewers comment. Same command to **re-verify** after you push a fix.

Follow this command file. Open [`docs/command-rules.md`](../../docs/command-rules.md) only if a rule here is unclear. Same command in Claude and Copilot.

## HARD GATE (required)

Calling **`/address-review` is not approval to edit.** Reviewer comments and Bitbucket “suggested changes” can be **wrong**.

**Turn 1 — analyze only.** Fetch or read the comments. For **each** comment, output a table (**Will apply** / skip / push back), then **stop**. Do not edit, commit, or push. The user can change which rows to apply **now**.

| Comment (file:line + author) | Valid? | Why (cite a path) | Proposal |
|------------------------------|--------|-------------------|----------|
| … | **Yes** / **No** / **Partial** | … | Fix X / push back / ignore suggested patch, keep intent |

**Partial** = intent is right, suggested code is wrong (propose the correct fix).

**Turn 2 — after the user says yes / apply / go / implement.** Do only the rows they approved, in **one pass**. Ticket files only. Run the matching tests. Show the diff. **Do not push** unless they asked. If they asked to push: run **`/push-code`** (or the same steps: fetch + `pull --ff-only` + `git push`, no `--force`, no merge of `origin/{{PR_BASE}}`). Conflicts / ff-only failure → stop. Same PR, same branch. Offer a short reply they can paste on the PR.

## Input

Paste the PR URL **and** the comments (or export). After loading integrations env, read `BITBUCKET_TRANSPORT` ([integrations-transport.md](../../docs/integrations-transport.md)):

| Transport | Fetch this PR only |
|-----------|-------------------|
| `rest` | `node tools/ai-kit/fetch-bitbucket-pr.mjs <prId>` — summarize comments; do not dump raw JSON |
| `mcp` | Bitbucket / Atlassian MCP if connected |
| `both` | REST script first; MCP if REST fails |

A URL alone is not enough if SSO blocks fetch — user paste still works.

## Classify each comment

| Bucket | After approval |
|--------|----------------|
| **Code — this repo** | Fix on the **ticket branch** (`feat/<TICKET>-…`). Not `ai-adoption`. |
| **Lasting convention** | `/update-context` — `AGENTS.md` first. Do not encode a Jira id. |
| **Other Git remote** | **LIMITED**. `/cross-repo-ticket` if that folder is open. Do not copy SPA files into a DC PR (or the reverse). |
| **Wrong / YAGNI / already done** | Push back with a cited path. Do not implement. |

Do **not** implement “all comments” blindly. Do **not** apply a suggested patch that undoes the ticket.

## Re-verify (after push, or anytime)

Run **`/address-review` again** with new comments, **or** `/code-review` on this branch vs **{{PR_BASE}}**. Same HARD GATE: new comments → analyze → stop → wait.

Same PR, same branch. No new scaffold. No auto-loop.

## Don’t

- Analyze and edit in the **same** turn  
- Auto-push on every comment  
- Push without `/push-code` (or fetch + `pull --ff-only`)  
- Merge `origin/{{PR_BASE}}` unless the user asked to rebase onto latest base  
- Force-push  
- Put tokens or MCP config in the repo  
- Mix kit/scaffold files into the ticket PR  
- Treat “combine with another repo” as one Bitbucket PR  

## Comments

<!-- paste PR URL + review comments -->
