# Analyze ticket — {{REPO_NAME}}

Follow [docs/command-rules.md](../../docs/command-rules.md). Same command in Claude and Copilot. Copilot: [`.github/prompts/analyze-ticket.prompt.md`](../../.github/prompts/analyze-ticket.prompt.md).

**HARD GATE:** Do **not** add `/jira-analysis`. This command has **two turns**. Calling `/analyze-ticket` is **not** approval to write the implementation plan. After Turn 1 the user can correct the reading **now** before Turn 2.

**Turn 1 — reading only.** This Jira, then Confluence: **linked pages first**; if none, **search from the Jira text** (not the whole space). Restate the ticket. **Stop.** No Scope contract, no file map, no implementation steps, no Ready: Yes.

**Turn 2 — after the user says yes / looks good / go**, or sends corrections they then accept. Then Scope contract + Test scope + plan. Still **no code**.

Phase A (hotfix) still uses two turns; Turn 1 can be short.

## Input

Paste the **Jira key** (or the issue). If Jira MCP is connected in the user's Cursor config, fetch **this issue only** — not the board.

If Confluence MCP is connected:

1. **Linked pages first** — remote links and URLs in the description (`pageId` preferred; `/display/...` may fail).  
2. **If there is no link** (common): **search** from this ticket’s **key + distinctive words in the summary/description/AC**. Use Confluence search/CQL. Do **not** crawl a space or parent tree. Do **not** embed or dump the whole wiki.  
3. List the **candidate titles** (a few). Fetch **only 1–3 pages** that clearly match **this** ticket. Skip generic standards / project history / repo-type pages unless the ticket is about those.  
4. **Ask the human** only if search returns **nothing useful** or hits are **ambiguous** (cannot tell which page is the spec). Then ask for URL (`pageId`) / paste / PDF. Do **not** invent PRD/SDR.

Do **not** put PATs or MCP config in the repo.

Jira is often ~30% of the spec. Do not treat Jira as 100%. A missing **link** is not “no Confluence” until search also fails.

## If Confluence still cannot help (required)

Do **not** invent PRD, SDR, AC, standards, repo types, or project history.

In Turn 1, say **what you tried** (Jira key, links, **search terms**, hits or empty). Then **ask the human** for **one of**:

1. Confluence **page URL** with `pageId` (or the page id), or  
2. **Paste** of that page, or  
3. A **downloaded PDF** of that page  

Then **stop**. No guessed spec. No Turn 2 until they provide it (or they explicitly say to continue on Jira-only, marked LIMITED / `[INFERRED — CONFIRM]`).

## Turn 1 — output (required), then stop

1. **Sources** — Jira key; Confluence pages used (linked and/or search hits). If none: **Need from you:** URL / paste / PDF (search terms + empty/ambiguous).
2. **Problem** — what the ticket is asking, in this repo's terms.
3. **Acceptance criteria** — as understood.
4. **Not in the ticket / likely out of scope** — from the text, not a full Scope contract.
5. **Jira vs Confluence** — what the pages add, change, or contradict. `[INFERRED — CONFIRM]` on guesses.
6. **Open questions** — blockers for understanding (not a file list).
7. **Other Git remotes mentioned** — name them as **LIMITED** candidates. Do not invent repos. Do not write per-repo plans yet.

Then **stop**. Ask: accept this reading, or send corrections? Do not continue to Turn 2 in the same response.

If the user replies with corrections only: update Turn 1, **stop again**.

## Turn 2 — after acceptance (required)

Apply accepted corrections. Then:

- Work phase A/B/C
- **Scope contract** (IN / OUT / LIMITED / IRRELEVANT) — reject a plan with no OUT OF SCOPE
- **Test scope** checkboxes (or N/A + evidence)
- File map — cite paths that **exist** in **this** repo only. No extra files “just in case.”
- Implementation plan (this repo only) — smallest steps; reuse existing modules
- Ready for `/generate-code`: **Yes** only if P0 questions are answered and Confluence (or explicit Jira-only) is enough. If not: **Ready: No**, list **Need from you**, **stop**
- If you found a **lasting** repo convention (not this Jira): **ask** whether to run `/update-context`. Do not edit `AGENTS.md` here.

If leftover is another Git repo: **LIMITED**. Do not invent that repo. If **all** involved folders are in the workspace, run **`/cross-repo-ticket`**. If any are missing, tell the user to add them. N remotes that change → N PRs, same Jira.

`/refine-analysis` is for after Turn 2, when the **plan** is wrong. Corrections **before** the plan stay on Turn 1.

## Don’t

- Analysis + implementation plan in the **same** turn
- Fetch a Jira board or crawl a Confluence **space**
- Write code, create files, or mark Ready: Yes in Turn 1
- Treat Jira as the full spec
- Invent Confluence/PRD/SDR/standards when search found nothing useful
- Skip Confluence search just because the Jira has **no link**
- Ready: Yes while open questions or contradictions remain
- A file map of new folders that do not exist in this repo

## Jira ticket

<!-- paste key or issue below -->
