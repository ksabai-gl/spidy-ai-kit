# Analyze ticket — {{REPO_NAME}}

**Follow** [`.cursor/commands/analyze-ticket.md`](../../.cursor/commands/analyze-ticket.md).

**Chat:** Turn 1 = Type, Jira facts, repo paths, **Repos** table (this repo enough?). Confirm. No false AC. Turn 2 after yes = Scope + **Files to change** table (this repo = plan; named remotes = suggested, no edit).

**Both turns are chat only** — no file is created or edited here. `/generate-code` applies, after **Ready: Yes** and a yes.

**Dependent repo:** give its **Local status** — open (offer `/cross-repo-ticket`, user runs it) / on disk (ask to add the folder) / not cloned (ask to clone first). Never start cross-repo yourself. Offer *"Wrong repo? Reply with the correct name."*

**Aim for Ready: Yes.** Answer open points yourself first — this repo's code and conventions, Jira description/AC/comments, then the linked Confluence page. One option fits an existing pattern → **decide it**: *“Assuming X, because `path` does it that way.”* Ask only when a wrong choice would hit behaviour / API / data / permissions / security.

**Ask simply:** plain English, one or two questions, `A or B?` with your recommendation and a reason, then stop. No internal labels (`P0`, `[ASSUMED — confirm]`) in the question.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not add extra commands unless they apply.
