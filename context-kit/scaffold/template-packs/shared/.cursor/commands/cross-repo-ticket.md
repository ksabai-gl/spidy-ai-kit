# Cross-repo ticket — {{REPO_NAME}}

Use when **one Jira** needs **two or more Git repos** (2, 3, 5 — as many as the ticket requires).

**HARD GATE:** This command is **plans only**. Do not generate code, commit, push, or open a PR here — even if a repo looks Ready: Yes. After the user approves the per-repo plans, they run `/generate-code` **in that repo**.

Follow [docs/command-rules.md](../../docs/command-rules.md). Same command in Claude and Copilot.

## When to use

- `/analyze-ticket` labelled leftover **LIMITED** (host SPA, other DC, another library).
- Reviewer asked to “combine” changes that live in more than one remote.
- You added **every involved repo folder** to this Cursor workspace.

**Do not use** for a ticket that only changes this repo. Use `/analyze-ticket` only.

## Before you act

1. List workspace folders. Name **every** repo this ticket needs. If **any** required repo is **not** open, **stop**. Say which folders to add (File → Add Folder to Workspace), then re-run `/cross-repo-ticket`. Do not invent missing repos.
2. Read **each** open involved repo’s `package.json` + `AGENTS.md`. Do not mix stacks.
3. Paste Jira (and Confluence PRD/SDR if you have them) below. If Confluence is missing, remaining design is LIMITED / `[INFERRED — CONFIRM]`.

Do **not** add every ATS repo “just in case.” Only folders this ticket actually needs.

## Output (required)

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

## Ticket

<!-- paste Jira + Confluence links or exports -->
