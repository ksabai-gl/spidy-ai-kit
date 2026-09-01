# Cross-repo ticket — {{REPO_NAME}}

Use when **one Jira** needs **two or more Git repos** (2, 3, 5 — as many as the ticket requires).

**HARD GATE:** This command is **plans only**. Do not generate code, commit, push, or open a PR here — even if a repo looks Ready: Yes. After the user approves the per-repo plans, they run `/generate-code` **in that repo** (workspace root = that folder). Re-read **that** repo’s `AGENTS.md` there.

**Two turns (same as `/analyze-ticket`).** Do not invent `/jira-analysis`.

**Turn 1 — reading only.** This Jira + Confluence (**linked pages**, else **search from Jira text**). List **every involved repo** in the workspace. Restate the shared problem / AC / gaps. If Confluence is missing or **contradicts** Jira: **ask**, **stop**. No per-repo Scope contract, no file maps, no merge-order plan, no Ready: Yes.

**Turn 2 — after yes / looks good / go** (or accepted corrections). Then one plan per repo + numbered merge order. Still no code.

Follow [docs/command-rules.md](../../docs/command-rules.md). Same command in Claude and Copilot.

## When to use

- `/analyze-ticket` labelled leftover **LIMITED** (host SPA, other DC, another library).
- Reviewer asked to “combine” changes that live in more than one remote.
- You added **every involved repo folder** to this Cursor workspace.

**Do not use** for a ticket that only changes this repo. Use `/analyze-ticket` only.

## Before you act

1. List workspace folders. Name **every** repo this ticket needs. If **any** required repo is **not** open, **stop**. Say which folders to add (File → Add Folder to Workspace), then re-run `/cross-repo-ticket`. Do not invent missing repos.
2. Read **each** open involved repo’s `package.json` + `AGENTS.md`. Do not mix stacks.
3. Paste the Jira key (or issue) below. Fetch **this issue**. Confluence: **linked pages first**; if none, **search from the Jira text** (not a space crawl). Fetch only pages that match this ticket. **Ask** for URL / paste / PDF only if search is empty or ambiguous. Do **not** invent the spec.

Do **not** add every ATS repo “just in case.” Only folders this ticket actually needs.

## Turn 1 — output, then stop

1. **Sources** — Jira key; Confluence page ids/titles (or “none — asked to paste”).
2. **Problem / AC / Jira vs Confluence** — shared reading. `[INFERRED — CONFIRM]` on guesses.
3. **Repos** — every involved folder that is open; any **missing** required folder → **stop** (do not invent it).
4. **Open questions** — understanding blockers only.

Then **stop**. Ask: accept this reading, or send corrections?

## Turn 2 — output (required)

Produce **one plan per involved repo**, not one mixed patch. Example with 5 remotes → **5 PRs**.

| Field | Meaning |
|-------|---------|
| **PR n** | One Bitbucket PR for **that** Git remote only |
| **Producer** | Owns a new API / shared behaviour. Merge **before** consumers that call it |
| **Consumer** | Calls another repo’s API. PR body: **Depends on** those producer PRs |
| **Same Jira** | Same ticket id on **every** PR title. Cross-link all PR URLs on Jira |
| **IN / OUT / LIMITED** | **Per repo**. Reject a plan with no OUT OF SCOPE |

For **each** repo:

- Scope contract (IN / OUT / LIMITED / IRRELEVANT)
- Files that exist **in that repo** (cite paths). Do not write another repo’s files into this one
- Test layers that apply **there** (or N/A + evidence)
- Merge order: numbered list (1 = no dependencies, then dependents)

If a repo is only **read** for an API check (no code change), say so: **no PR**.

## Merge order (example)

1. Shared / lowest library (e.g. `job-dc`)  
2. Other libraries that depend on (1)  
3. Host SPAs last  

Never merge a consumer before the producer API exists in a version that consumer can install.

## Rules

- N remotes that change → **N Bitbucket PRs**. Never copy SPA files into a DC PR (or the reverse).
- Generate code **only** in the repo that owns the file, after **Ready: Yes** for that repo (`/generate-code` there).
- Do not treat a parent `C:\ICIMS` `AGENTS.md` as the source of truth. Context stays per repo.
- Public API needed by a host belongs in the **producer** PR, documented for consumers.
- Confluence: same rules as `/analyze-ticket` (this ticket only). Do not apply a generic wiki page to every remote.
- Each repo’s plan cites **that** repo’s existing files. No redundant work duplicated across remotes.
- Ready: Yes **per repo** only when that repo’s P0s are answered. Otherwise Ready: No and **Need from you**.

## Ticket

<!-- paste Jira + Confluence links or exports -->
