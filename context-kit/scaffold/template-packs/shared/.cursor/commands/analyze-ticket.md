# Analyze ticket — {{REPO_NAME}}

Follow [`.github/prompts/analyze-ticket.prompt.md`](../../.github/prompts/analyze-ticket.prompt.md) when present, or reference **{{REFERENCE_REPO}}**.

- Mandatory **Scope contract** + **Test scope** checkboxes
- No code. No new files. Chat analysis only.
- Follow [docs/command-rules.md](../../docs/command-rules.md): analyze this repo first; no invented files; no N/A without evidence; no extra commands unless they apply.
- If leftover is another repo (host SPA / other DC): label **LIMITED**. Do not invent that repo. If **all** involved folders are in the workspace, run **`/cross-repo-ticket`**. If any are missing, tell the user to add them. N remotes that change → N PRs, same Jira.

## Jira ticket

<!-- paste below -->
