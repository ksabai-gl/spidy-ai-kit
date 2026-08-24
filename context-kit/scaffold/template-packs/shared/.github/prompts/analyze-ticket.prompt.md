---
mode: 'agent'
description: 'Analyze a pasted ticket — spec, scope contract, test scope. No code.'
---

# Analyze ticket — {{REPO_NAME}}

Follow [`.cursor/commands/analyze-ticket.md`](../../.cursor/commands/analyze-ticket.md) and root [`AGENTS.md`](../../AGENTS.md).

- Mandatory **Scope contract** + **Test scope**
- No code, no file edits
- Mark guesses `[INFERRED — CONFIRM]`
- [docs/command-rules.md](../../docs/command-rules.md): analyze this repo first; no invented files; no N/A without evidence; no extra commands unless they apply.
- Other-repo leftover → **LIMITED** + `/cross-repo-ticket` if **all** involved folders are in the workspace (N PRs, same Jira).
