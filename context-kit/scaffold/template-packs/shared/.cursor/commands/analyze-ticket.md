# Analyze ticket â€” {{REPO_NAME}}

Follow [docs/command-rules.md](../../docs/command-rules.md). Same command in Claude and Copilot. Copilot: [`.github/prompts/analyze-ticket.prompt.md`](../../.github/prompts/analyze-ticket.prompt.md).

**HARD GATE:** Do **not** add `/jira-analysis`. This command has **two turns**. Calling `/analyze-ticket` is **not** approval to write the implementation plan. After Turn 1 the user can correct the reading **now** before Turn 2.

**Turn 1 â€” reading only.** Read the Jira **headline + description** (and AC). Search **this repo**. Fill the **Repos** table: **this repo enough?** or **named** dependents + why. Confluence only if Jira is not enough. Name **ticket type**. **Stop and confirm.** No plan in Turn 1. No invented AC, files, or remotes.

**Turn 2 â€” after the user says yes / looks good / go**, or sends corrections they then accept. Then Scope contract + Test scope + plan. Still **no code**.

Phase A (hotfix) still uses two turns; Turn 1 can be short.

## Input

Paste the **Jira key** (or the issue). Fetch **this issue only** â€” not the board.

## Read order (Turn 1)

1. **Jira** â€” summary (headline) + description + AC fields. Facts only. Do not add behaviour that is not in the text.  
2. **This repo** â€” `AGENTS.md` + search existing paths that match those facts. Cite **real** files, or `none found`.  
3. **Repos** â€” see **Repos (Turn 1)** below. Verdict: **this repo enough** / **needs named remotes** / **unsure** (ask).  
4. **Enough for Confluence?** If Jira + this repo is enough for AC/repro â†’ skip Confluence search (unless a page is already linked). If no â†’ Confluence rules below.  
5. **Still not enough?** **Need from you** (what is missing). **Stop.** Do not fill gaps with a false analysis.

Always **confirm** with the user before Turn 2. They may refine the reading.

## Repos (Turn 1) â€” required table

**Verdict (one):** `this repo enough` | `needs other repos` | `unsure`

Name remotes **only** from evidence (cite the row):

1. Jira headline, description, AC, **components**, labels, issue links â€” **exact** repo / service names (`job-dc`, `application-spa`, `question-service`, â€¦).  
2. This repo `AGENTS.md` if it names a sibling / producer / host.  
3. This repo `{{MANIFEST_FILE}}` / git remotes if they clearly name another org repo.  
4. Open workspace folders **only if** they match a name already found above.

**Do not:** invent a remote from â€œbackendâ€ / â€œAPIâ€ / â€œhost SPAâ€ with no name (ask which). Do not list every `C:\ICIMS` folder. Mark guesses `[INFERRED â€” CONFIRM]`.

Print this table (skip extra rows):

| Repo | Role | This ticket | Local status | Evidence |
|------|------|-------------|--------------|----------|
| {{REPO_NAME}} | this checkout | change here / enough | open | real paths or `none found` |
| *(named remote)* | producer / consumer / read-only | needed / LIMITED / no PR | open / on disk / not cloned | Jira line, component, or AGENTS |

**Local status** â€” check the workspace folders, then the sibling folders next to this repo:

| Status | Meaning | Next step (offer â€” do not run it yourself) |
|--------|---------|--------------------------------------------|
| **open** | folder is in this Cursor workspace | Offer `/cross-repo-ticket` â€” it can read that repo's real files |
| **on disk** | cloned next to this repo, not in the workspace | Ask them to add the folder (File â†’ Add Folder to Workspace), then `/cross-repo-ticket` |
| **not cloned** | not found locally | Ask them to **clone it first**, then add the folder. Do not guess its files |

**This repo enough?**

- **Yes** â†’ Turn 2 plans **this** repo only.  
- **No** â†’ Turn 2 still plans **this** repo only; other remotes **LIMITED** by name, plus the matching next step above.  
- **Unsure** â†’ **Need from you**, stop. No Turn 2.

**Wrong repo named?** End the table with one line: *"Wrong repo? Reply with the correct name."* If they correct it: update the table, keep the rest of the reading, **stop again**. Do not re-run the whole analysis and do not argue â€” the user's repo name wins.

`/cross-repo-ticket` is **never** started by this command. Offer it; the user runs it.

## Confluence (do not always search)

1. Read **this Jira** + **this repo** (`AGENTS.md`, existing paths).  
2. **Linked page on the Jira** â†’ fetch **that page only**. Not a space crawl.  
3. **Jira is enough** for this repo (clear AC / repro; typical **bug** or **sustenance**) â†’ **do not search Confluence**. Sources: Jira. Write `Confluence: skipped (Jira enough)`.  
4. **Jira is not enough** (missing AC, unclear API, feature with no spec) â†’ **then** search from key + distinctive AC words. Fetch **1â€“3** pages that match **this** ticket. Skip generic wiki.  
5. Search empty or ambiguous â†’ **ask** URL / paste / PDF. **Stop.** Do not invent PRD/SDR.

Do **not** put PATs or MCP config in the repo.

## Ticket type (required)

Read Jira **issuetype** first. Map to **one** bucket. Do not invent extra names (`story` / `new feature` / `enhancement` = same bucket).

| Bucket | Jira types (examples) | Plan |
|--------|----------------------|------|
| **Bug** | Bug, Defect, Sustenance | Smallest fix. Skip Confluence search if AC/repro is clear. |
| **Support** | Support, Production issue, Incident | Repro + existing path only. Do not grow into a feature. |
| **Story** | Story, Feature, Enhancement, New Feature, Task | Scope contract. Search Confluence only if Jira is not enough. |

If issuetype is missing: infer from summary, mark `[INFERRED â€” CONFIRM]`.

Hotfix / Phase A is still two turns; Turn 1 stays short.

## Answer it yourself first (before any â€œNeed from youâ€)

**Aim for Ready: Yes.** `Need from you` is a **last resort**, not the default. An unanswered question is only a blocker after you looked.

For **every** open question, try these in order and say which one answered it:

1. **This repo's code** â€” a similar feature, hook, component, or api call already solved it. Cite the path.  
2. **This repo's conventions** â€” `AGENTS.md`, existing tests, error/loading/i18n patterns. Follow them.  
3. **Jira** â€” description, AC, **comments**, attachments, linked issues.  
4. **Linked Confluence page** (only if the Jira links one, or Jira is not enough).  
5. **Git history** â€” a past commit / ticket that touched the same file.

Then decide, in **plain words** (these labels are for you â€” the user just sees the sentence):

| Case | Test | What the user sees |
|------|------|--------------------|
| Answered | An existing path or Jira line answers it | Just use it, cite the file. Say nothing extra. |
| Assumed | No explicit answer, but one option matches this repo and is cheap to change | One line: **Assuming X, because `path` already does it that way.** Keep planning. |
| Must ask | Not derivable **and** a wrong choice changes behaviour, an API, data, permissions, or security | **Question:** one plain question + your suggested answer. Stop. |

**Assumed â‰  invented.** An assumption follows a real pattern in **this** repo and names it. Inventing an API, a Confluence page, AC, or a file is still forbidden.

**Rule of thumb:** if you can name the file you would change and a sensible default, **assume it** â€” do not ask.

## Asking the user (keep it simple)

When you must ask, ask like a colleague, not like a form:

- **Plain English.** No `P0`, no `[ASSUMED â€” confirm]`, no rule numbers, no internal labels in the question.
- **One or two questions max.** Most important first. Not a checklist of eight.
- **Give the choice.** `A or B?` with **your** recommendation and one reason â€” never an open â€œplease clarify the requirementsâ€.
- **Say why you need it** in a few words (what you cannot decide without it).
- **Say what happens next**: â€œTell me A or B and I will continue.â€
- Then **stop** and wait. Do not also dump the plan, the rules, or extra options.

**Good:** â€œShould an expired link show the error page, or redirect to login? I'd redirect â€” `src/routes/session.ts` already does that. Tell me which and I'll continue.â€

**Bad:** â€œReady: No. P0 blockers remain. Need from you: 1) clarify AC 2) confirm scope 3) provide Confluence 4) â€¦â€

## If search was needed and still cannot help

Do **not** invent PRD, SDR, AC, or standards. First give what you **did** find (repo paths, Jira facts, the pattern you would follow) and what you would do by default. Then ask for a URL / paste / PDF â€” for the **one part you truly cannot decide**, not the whole ticket. **Stop.** No Turn 2 until they provide it (or they say continue Jira-only, marked LIMITED / `[INFERRED â€” CONFIRM]`).

## Turn 1 â€” output (required), then stop

**Length (strict):** each item below = **at most 3 short bullets**, except **Repos** = the table (no extra prose). Do not explain MCP, these rules, or other commands.

1. **Type** â€” Jira issuetype â†’ **Bug** / **Support** / **Story**. `[INFERRED â€” CONFIRM]` if guessed.  
2. **Jira** â€” headline + what the description actually says (facts only).  
3. **This repo** â€” matching paths found, or `none found`.  
4. **Repos** â€” the table (incl. **Local status**) + **This repo enough?** Yes / No / Unsure. Named remotes only. If No: the next step for each remote (open â†’ offer `/cross-repo-ticket`; on disk â†’ add folder; not cloned â†’ clone first). End with *"Wrong repo? Reply with the correct name."*  
5. **Sources** â€” Confluence: linked **or** `skipped (Jira enough)` **or** search hits **or** Need from you.  
6. **AC** â€” only what Jira (and a fetched page) state.  
7. **Assuming / Question** â€” assumptions as one plain line each (`Assuming X, because path`). A real blocker becomes **one plain question + your suggested answer**. Nothing open â†’ `No blockers`.  
8. **Confirm** â€” â€œAccept this reading, or send corrections?â€ With assumptions: â€œIf you don't correct them, I'll use them.â€

Then **stop.** Do not continue to Turn 2 in the same response.

If the user replies with corrections only: update Turn 1, **stop again**.

## Turn 2 â€” after acceptance (required)

Apply accepted corrections. Then **only**:

- Work phase A/B/C (one line)
- **Type** â€” same bucket as Turn 1 (Bug / Support / Story)
- **Scope contract** â€” four short lists (IN / OUT / LIMITED / IRRELEVANT). **Bug/Support:** tiny IN, explicit OUT (no extra features). **Story:** full four lists.
- **Test scope** â€” checkboxes or N/A + one evidence path. **Bug/Support:** tests for the repro only.
- **Files to change** â€” the table below (this repo = plan; named remotes = **suggested only**)
- Plan â€” numbered steps, **â‰¤ 8**, sized to the type. Each step must be concrete enough for `/generate-code`: **file + what changes**, not â€œhandle the APIâ€.
- **Assuming** â€” plain lines: *what you chose* + *the repo path it follows*. None â†’ skip this section.
- **Ready** â€” see below
- Lasting convention? One question: run `/update-context`? Do not edit `AGENTS.md` here.

### Ready (aim for Yes)

| Ready | When | Next |
|-------|------|------|
| **Yes** | Nothing you must ask about. Assumptions are fine â€” just list them. | `Next: /generate-code` â€” it implements the plan **including** those assumptions |
| **No** | One real must-ask remains | Ask it plainly + your suggested answer. Stop. |

**Ready: No needs a real question.** â€œNot fully clearâ€ is not one. If you only made assumptions, Ready is **Yes**.

No preamble. No restating Turn 1.

### Files to change (required table)

| Repo | File | Change | Why |
|------|------|--------|-----|
| {{REPO_NAME}} | existing path | edit / new / test | AC or Jira line |
| *(named remote)* | path **or** `[INFERRED â€” CONFIRM]` | suggested â€” **no edit here** | why that repo is involved |

- **This repo rows:** cite paths that **exist** (a new file must say `new` and sit in an existing folder).
- **Named remote rows:** suggestion for the user to review. Path unknown (folder not open) â†’ say `folder not open â€” confirm path`. Not cloned â†’ `not cloned â€” clone first`. Never open, read-write, or plan edits in a repo that is not this checkout.
- **Nothing is applied by this command.** This table is a plan. `/generate-code` (this repo, after **Ready: Yes**) or `/cross-repo-ticket` (other repos) does the work â€” each with its own approval.

- **Repos** â€” same verdict as Turn 1. Named remotes stay **LIMITED** until `/cross-repo-ticket`. Do not invent a dependency.

`/refine-analysis` is for after Turn 2, when the **plan** is wrong. Corrections **before** the plan stay on Turn 1.

## Donâ€™t

- Analysis + implementation plan in the **same** turn
- Search Confluence when Jira + this repo is already enough (bug / sustenance with clear AC)
- Fetch a Jira board or crawl a Confluence **space**
- Write code, create files, or mark Ready: Yes in Turn 1
- Invent Confluence/PRD/SDR when search was not needed or found nothing useful
- Ready: Yes while open questions or contradictions remain
- A file map of new folders that do not exist in this repo
- Edit, create, or â€œfixâ€ any file in this repo or a dependent repo â€” both turns are **chat only**
- A **Files to change** table with no repo column, or dependent-repo rows not marked **suggested**
- Split Story / new feature / enhancement into four different types
- Guess files or AC that are not in Jira / this repo
- Skip the headline or description
- Invent a second repo / dependency, or list every ATS folder â€œjust in caseâ€
- Skip the **Repos** table or mark **this repo enough** when Jira named another remote
- Start `/cross-repo-ticket` yourself â€” offer it, the user runs it
- Plan files for a repo that is **not cloned** (ask them to clone, then stop)
- Keep a repo name the user corrected
- False or padded analysis when info is missing (ask instead)
- Grow a Bug or Support ticket into a new feature
- **Ready: No / Need from you before searching** this repo, Jira comments, and the linked page
- Ask about something an existing file already answers, or a vague â€œplease clarify the requirementâ€ with no suggested answer
- Speak to the user in internal labels (`P0`, `[ASSUMED â€” confirm]`, rule numbers) or fire a list of questions at once
- A plan step too vague to code (`handle the API`) instead of file + change

## Jira ticket

<!-- paste key or issue below -->
