---
mode: 'agent'
description: 'Two-turn ticket analysis: reading first, Scope + plan only after yes. No code.'
---

# Analyze ticket — {{REPO_NAME}}

Follow [`.cursor/commands/analyze-ticket.md`](../../.cursor/commands/analyze-ticket.md) and root [`AGENTS.md`](../../AGENTS.md).

- **Turn 1:** this Jira; Confluence **linked pages**, else **search from Jira text** (not a space crawl). Restate; **stop**. Ask URL / paste / PDF only if search fails. Do not invent.
- **Turn 2:** after **yes / looks good / go** — Scope contract + Test scope + plan. No code.
- Mark guesses `[INFERRED — CONFIRM]`
- [docs/command-rules.md](../../docs/command-rules.md): analyze this repo first; no invented files; no N/A without evidence; no extra commands unless they apply.
- Other-repo leftover → **LIMITED** + `/cross-repo-ticket` if **all** involved folders are in the workspace (N PRs, same Jira).
