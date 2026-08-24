# Address review — {{REPO_NAME}}

Use **after `/create-pr`** when reviewers comment. Same command to **re-verify** after you push a fix.

Follow [docs/command-rules.md](../../docs/command-rules.md). Same command in Claude and Copilot.

## Input

Paste the PR URL **and** the comments (or export). If Bitbucket MCP is connected, fetch **this PR only**. A URL alone is not enough if SSO blocks fetch.

Do **not** require the scaffold to generate MCP. Connect MCP manually, or paste.

## Classify each comment (required)

| Bucket | What to do |
|--------|------------|
| **Code — this repo** | Fix on the **ticket branch** (`feat/<TICKET>-…`). Not `ai-adoption`. |
| **Lasting convention** | `/update-context` — `AGENTS.md` first. Do not encode a Jira id. |
| **Other Git remote** | **LIMITED**. `/cross-repo-ticket` if that folder is open. Do not copy SPA files into a DC PR (or the reverse). |
| **Wrong / YAGNI / already done** | Push back with a cited path. Do not implement. |

Do **not** implement “all comments” blindly. Verify against this repo first.

## Then

1. Implement only **Code — this repo** items. Ticket files only.  
2. Run the tests that match the change (`package.json` runner — do not invent e2e).  
3. Show the diff. **Do not push** unless the user asked.  
4. If they asked to push: `git push` the ticket branch (no force).  
5. Offer a short **reply they can paste** on the PR (what changed / what was leftover / what you pushed back).

## Re-verify (after push, or anytime)

Run **`/address-review` again** with new comments, **or** `/code-review` on this branch vs **{{PR_BASE}}**.

Same PR, same branch. No new scaffold. No auto-loop.

## Don’t

- Auto-push on every comment  
- Put tokens or MCP config in the repo  
- Mix kit/scaffold files into the ticket PR  
- Treat “combine with another repo” as one Bitbucket PR  

## Comments

<!-- paste PR URL + review comments -->
