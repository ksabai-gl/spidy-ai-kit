---
description: Cross-repo ticket â€”
---

# Cross-repo ticket â€” {{REPO_NAME}}

Use when **one Jira** needs **two or more Git repos** (2, 3, 5 â€” as many as the ticket requires).

**HARD GATE:** This command is **plans only**. Do not generate code, commit, push, or open a PR here â€” even if a repo looks Ready: Yes. After the user approves the per-repo plans, they run `/generate-code` **in that repo** (workspace root = that folder). Re-read **that** repoâ€™s `AGENTS.md` there.

**Two turns for this command.** Do not use the one-reply `/analyze-ticket` shortcut. Do not invent `/jira-analysis`.

**Turn 1 â€” reading only.** This Jira + this repo first. Confluence: **linked page only**, or **search only if Jira is not enough**. **Repos table** (same evidence rules as `/analyze-ticket`): this checkout + **named** remotes from Jira / AGENTS â€” not every ATS folder. Restate AC / gaps. If a fetched page **contradicts** Jira: **ask**, **stop**. No per-repo plans in Turn 1.

**Turn 2 â€” after yes / looks good / go** (or accepted corrections). Then one plan per repo + numbered merge order. Still no code.

Follow this command file. Open [`docs/command-rules.md`](../../docs/command-rules.md) only if a rule here is unclear. Same command in Claude and Copilot.

## When to use

- `/analyze-ticket` labelled leftover **LIMITED** (host SPA, other DC, another library).
- Reviewer asked to â€œcombineâ€ changes that live in more than one remote.
- You added **every involved repo folder** to this Cursor workspace.

**Do not use** for a ticket that only changes this repo. Use `/analyze-ticket` only.

## Before you act

1. List workspace folders. Name **every** repo this ticket needs, then give each a **Local status**: **open** / **on disk** (cloned nearby, not in the workspace) / **not cloned**. If any required repo is not **open**, **stop** and say exactly what to do â€” add the folder, or **clone it first** then add it. Do not invent missing repos or plan their files.
2. Read **each** open involved repoâ€™s `{{MANIFEST_FILE}}` + `AGENTS.md`. Do not mix stacks.
3. Paste the Jira key (or issue) below. Fetch **this issue** using the same REST/MCP rules as `/analyze-ticket` ([integrations-transport.md](../../docs/integrations-transport.md)). Confluence: linked page, or search **only if Jira is not enough**. Do **not** invent the spec.

Do **not** add every ATS repo â€œjust in case.â€ Only folders this ticket actually needs.

## Turn 1 â€” output, then stop

1. **Type** â€” Jira issuetype â†’ **Bug** / **Support** / **Story**.  
2. **Jira** â€” headline + description facts.  
3. **This repo (each open folder)** â€” matching paths or `none found`.  
4. **Repos** â€” table: Repo | Role (producer/consumer/read-only) | Change this ticket? | **Local status** | Evidence. **This workspace enough?** Any required remote not **open** â†’ say add-folder or clone-first, **stop**. End with *"Wrong repo? Reply with the correct name."* â€” a correction updates the table only; **stop again**.  
5. **Sources** â€” Jira key; Confluence: linked **or** `skipped (Jira enough)` **or** search hits.  
6. **Gaps** â€” Need from you if blocked.

Then **stop**. Ask: accept this reading, or send corrections?

## Turn 2 â€” output (required)

Produce **one plan per involved repo**, not one mixed patch. Example with 5 remotes â†’ **5 PRs**.

| Field | Meaning |
|-------|---------|
| **PR n** | One Bitbucket PR for **that** Git remote only |
| **Producer** | Owns a new API / shared behaviour. Merge **before** consumers that call it |
| **Consumer** | Calls another repoâ€™s API. PR body: **Depends on** those producer PRs |
| **Same Jira** | Same ticket id on **every** PR title. Cross-link all PR URLs on Jira |
| **IN / OUT / LIMITED** | **Per repo**. Reject a plan with no OUT OF SCOPE |

For **each** repo:

- Scope contract (IN / OUT / LIMITED / IRRELEVANT)
- **Files to change** table (below) â€” paths that exist **in that repo**. Do not write another repoâ€™s files into this one
- Test layers that apply **there** (or N/A + evidence)
- Merge order: numbered list (1 = no dependencies, then dependents)

### Files to change (per repo, required)

| Repo | File | Change | Why | Depends on |
|------|------|--------|-----|------------|
| repo A (producer) | existing path | edit / new / test | AC line | â€” |
| repo B (consumer) | existing path | edit / new / test | calls repo Aâ€™s API | repo A PR |

- One block per repo. Folder **not open** â†’ no rows; say `folder not open â€” add it and re-run`. Do not guess that repoâ€™s paths.
- Consumer rows name the **producer** they wait on. Producer merges first.
- Read-only repo (API check, no change) â†’ **no rows, no PR**.
- **Nothing is applied here.** Every row is a proposal. Code happens later in `/generate-code`, **in the owning repo**, after that repo is **Ready: Yes** and the user says yes there.

If a repo is only **read** for an API check (no code change), say so: **no PR**.

## Merge order (example)

1. Shared / lowest library (e.g. `job-dc`)  
2. Other libraries that depend on (1)  
3. Host SPAs last  

Never merge a consumer before the producer API exists in a version that consumer can install.

## Rules

- N remotes that change â†’ **N Bitbucket PRs**. Never copy SPA files into a DC PR (or the reverse).
- Generate code **only** in the repo that owns the file, after **Ready: Yes** for that repo (`/generate-code` there).
- Do not treat a parent `C:\ICIMS` `AGENTS.md` as the source of truth. Context stays per repo.
- Public API needed by a host belongs in the **producer** PR, documented for consumers.
- Confluence: same rules as `/analyze-ticket` (this ticket only). Do not apply a generic wiki page to every remote.
- Each repoâ€™s plan cites **that** repoâ€™s existing files. No redundant work duplicated across remotes.
- Ready **per repo**, same test as `/analyze-ticket`: resolve what you can from that repoâ€™s code + Jira; assumptions are fine if you list them (*â€œAssuming X, because `path`â€*); **Ready: No only for a real must-ask**, and ask it plainly with your suggested answer.
- **Both turns are chat only.** No edit, create, commit, push, or PR in this command â€” in **any** open folder. Plans are suggestions until the user approves them repo by repo.

## Ticket

<!-- paste Jira + Confluence links or exports -->
