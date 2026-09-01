---
mode: 'agent'
description: 'Two-turn ticket analysis: reading first, Scope + plan only after yes. No code.'
---

# Analyze ticket — {{REPO_NAME}}

Follow [`.cursor/commands/analyze-ticket.md`](../../.cursor/commands/analyze-ticket.md) and root [`AGENTS.md`](../../AGENTS.md).

- **Turn 1:** Jira headline + description + this repo (real paths) + Type + **Repos** table (`this repo enough` or named remotes + evidence). Confluence only if Jira not enough. If still blocked: **ask**. **Stop and confirm.** No false AC.
- **Turn 2:** after **yes** — Scope lists + **Files to change** table (Repo | File | Change | Why) + plan (≤ 8 steps). **No code.** This repo = paths that exist; named remotes = **suggested only**, LIMITED until `/cross-repo-ticket`.
- **Aim for Ready: Yes.** Resolve open points from this repo's code/conventions, Jira (incl. comments), then the linked page. Fits an existing pattern → decide it: *“Assuming X, because `path`.”* Ask only when a wrong choice would hit behaviour / API / data / permissions / security.
- **Ask simply:** plain English, one or two questions, `A or B?` + your recommendation and a reason, then stop. No internal labels in the question.
- Plan steps must be codeable: **file + what changes**, not “handle the API”.
- Mark guesses `[INFERRED — CONFIRM]`. Do not invent a remote with no Jira/AGENTS name.
- [docs/command-rules.md](../../docs/command-rules.md): analyze this repo first; no invented files; no N/A without evidence; no extra commands unless they apply.
- Other-repo leftover → **LIMITED** + **Local status**: open → offer `/cross-repo-ticket` (the **user** runs it); on disk → ask to add the folder; **not cloned** → ask to clone first, then add. Never auto-start cross-repo. Offer *"Wrong repo? Reply with the correct name."*
