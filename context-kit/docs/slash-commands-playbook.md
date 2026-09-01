---
body_class: doc
pdf_options:
  format: A4
  printBackground: true
  displayHeaderFooter: true
  headerTemplate: '<div></div>'
  footerTemplate: '<div style="font-size:8pt;color:#5b6b7a;width:100%;padding:0 14mm;font-family:Segoe UI,Calibri,sans-serif;"><span>AI Context Kit · slash commands playbook</span><span style="float:right;">Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
  margin:
    top: 14mm
    bottom: 18mm
    left: 14mm
    right: 14mm
---

<style>
@page { size: A4; margin: 16mm 14mm 18mm 14mm; }
html { font-size: 11pt; }
body { font-family: "Segoe UI", Calibri, "Helvetica Neue", Arial, sans-serif; color: #1a2330; line-height: 1.5; }
h1 { font-size: 20pt; color: #0b3a5b; margin: 0 0 8pt; }
h2 { font-size: 13.5pt; color: #0b3a5b; border-bottom: 2.5px solid #1a7a8c; padding-bottom: 4pt; margin: 18pt 0 10pt; page-break-after: avoid; }
h3 { font-size: 11.5pt; color: #145a73; margin: 12pt 0 6pt; page-break-after: avoid; }
p, li { font-size: 10.5pt; }
table { width: 100%; border-collapse: collapse; margin: 8pt 0 12pt; font-size: 9.5pt; }
th { background: #0b3a5b; color: #fff; text-align: left; padding: 6pt 8pt; }
td { padding: 5pt 8pt; border-bottom: 1px solid #d5dee6; vertical-align: top; }
tr:nth-child(even) td { background: #f4f8fa; }
code, pre { font-family: Consolas, "Cascadia Mono", "Courier New", monospace; font-size: 8.5pt; }
code { background: #eef3f6; padding: 1pt 4pt; border-radius: 2pt; color: #0b3a5b; }
pre { background: #0b3a5b; color: #e8f4f7; padding: 10pt 12pt; border-radius: 4pt; white-space: pre-wrap; word-break: break-word; }
.callout { background: #e8f4f7; border-left: 4px solid #1a7a8c; padding: 8pt 12pt; margin: 8pt 0 12pt; }
.callout.warn { background: #fef3c7; border-left-color: #d97706; }
.cover { background: linear-gradient(135deg, #0b3a5b 0%, #1a7a8c 100%); color: #fff; padding: 18pt 20pt; border-radius: 6pt; margin-bottom: 14pt; }
.cover h1 { color: #fff; font-size: 18pt; }
.cover p { margin: 4pt 0 0; opacity: 0.95; }
.flow-v { margin: 8pt 0 12pt; }
.vstep { background: #f4f8fa; border-left: 4px solid #1a7a8c; padding: 6pt 10pt; margin: 0 0 4pt; border-radius: 0 4pt 4pt 0; font-size: 9.5pt; }
.vstep strong { color: #0b3a5b; }
h3 + p { margin-top: 4pt; }
ul { margin: 4pt 0 8pt; padding-left: 18pt; }
ul li { font-size: 10pt; margin: 2pt 0; }
</style>

<div class="cover">
<h1>Slash commands playbook — analyze-ticket to create-pr</h1>
<p>Each command: what it does · what it does not do · when · input · output · hard gate</p>
</div>

Same commands in **Cursor**, **Claude**, and **Copilot**. Always-on context: root `AGENTS.md` (not a slash command).

**Every command:** read **this** repo first (`package.json`, folders, `AGENTS.md`). Do not invent files. Do not say N/A without a cited path. If info is missing, **ask and stop**. Smallest IN SCOPE change. Ask permission before `/update-context`; then follow the new context. Full rules: `docs/command-rules.md`.

**Chat (strict):** Tables and short bullets. Exact plan / preview / result. No extra paragraphs. User will not read a wall of text.

**Preview then yes (every apply):** Before create / edit / push / PR, the agent prints **Will apply** vs **Will ignore**, then **stops**. You can drop or add items **now**. After **yes / apply / go**, it does only the “Will apply” rows. Do not wait until after completion to change scope.

---

## Benefits of using the command path

| Benefit | Why |
|---------|-----|
| Shared path | Every developer runs the same sequence — not 10 ChatGPT styles |
| Scope before code | IN / OUT / LIMITED stops “fix the whole ATS” |
| Honest leftovers | Other repo / host SPA is LIMITED, not faked |
| Tests stay honest | Test commands do not patch `src/` to go green |
| Evidence for QA | `/final-report` = measured tests + review + leftovers |
| Cross-repo without a parent agent | `/cross-repo-ticket` when 2–5+ folders are open |

**Pros:** fewer wrong tools/files; same Cursor/Claude/Copilot set; skip-existing scaffold.  
**Cons:** hallucination not gone; tokens not measured; other repo must be **open**; N remotes → N PRs; `--overwrite-agents` can wipe rich `AGENTS.md`.

---

## Step-by-step execution plan (single repo)

Do these in order. Skip a test command only with **evidence** (no runner / no files in that layer).

<div class="flow-v">
  <div class="vstep"><strong>1. Open this repo</strong> as the Cursor workspace root (not all of C:\ICIMS).</div>
  <div class="vstep"><strong>2. /analyze-ticket Turn 1</strong> — headline + description + this repo + type + <strong>Repos</strong> table (this repo enough?). Confirm. Confluence only if Jira not enough. <strong>Stop.</strong></div>
  <div class="vstep"><strong>3. Accept or correct</strong> — yes / looks good / corrections. Then <strong>Turn 2</strong>: Scope contract + plan. Reject a plan with no OUT OF SCOPE. Guess = [INFERRED — CONFIRM].</div>
  <div class="vstep"><strong>4. Other remotes?</strong> If LIMITED names other repos: add those folders → <code>/cross-repo-ticket</code> (same two turns; see plan B). Else continue here.</div>
  <div class="vstep"><strong>5. Wrong plan?</strong> <code>/refine-analysis</code> with v1 + corrections (after Turn 2). Do not edit AGENTS.md for one ticket.</div>
  <div class="vstep"><strong>6. Ready: Yes?</strong> Then <code>/generate-code</code>. If Ready: No, stop.</div>
  <div class="vstep"><strong>7. /generate-unit-tests</strong> if hooks/utils changed.</div>
  <div class="vstep"><strong>8. /generate-integration-tests</strong> if component/provider/ref changed.</div>
  <div class="vstep"><strong>9. /generate-e2e-tests</strong> only if this repo already has Playwright/Cypress/Selenium.</div>
  <div class="vstep"><strong>10. /quality-gate</strong> — re-read <code>package.json</code> (scripts can change). Run lint / format if present / test / build + dependency advisories (high/critical, 60s max). Table of pass/fail. If fail: propose fixes, <strong>stop</strong>. Fix after yes, <strong>or</strong> continue despite fail only if they say so explicitly. Do not invent Prettier, <code>sonar-scanner</code>, or Veracode.</div>
  <div class="vstep"><strong>11. /code-review</strong> — ticket files vs base. Do not run lint/test here.</div>
  <div class="vstep"><strong>12. /final-report</strong> — after review. Measured tests only.</div>
  <div class="vstep"><strong>13. /push-code</strong> — analyze files first; refuse unasked <code>.md</code>/kit. Push this feature branch. Does <strong>not</strong> merge <code>master</code>. Does not open a PR.</div>
  <div class="vstep"><strong>14. /create-pr</strong> — one Git remote = one Bitbucket PR from this feature branch into the PR base. Ticket files only. Does <strong>not</strong> merge. <code>/quality-gate</code> passed <strong>or</strong> explicit waive. Branch must already be on origin.</div>
  <div class="vstep"><strong>15. /address-review</strong> — if reviewers comment. Paste comments. Analysis first; fix after you approve. Re-run after push to re-verify.</div>
</div>

**Lasting repo rule (not a ticket):** `/update-context` (leads). Not a re-scaffold.

---

## Step-by-step execution plan (2 or more repos)

Example: 5 remotes that change → **5 PRs**. Same Jira on every title.

1. Add **only** the folders this Jira needs (File → Add Folder to Workspace).  
2. `/cross-repo-ticket` + Jira. Turn 1 reading → **stop** → Turn 2 per-repo plans after yes. Confluence only if linked or Jira not enough.  
3. Get **one plan per repo** + numbered merge order (libraries first, SPAs last).  
4. For **each** changing repo: Ready: Yes → `/generate-code` **in that repo** → tests → `/quality-gate` → `/code-review` → `/final-report` → `/push-code` → `/create-pr`.  
5. Link all PR URLs on the Jira. Consumer PRs say **Depends on** producer PRs.  
6. Merge producers first. Do not merge a SPA that calls an API that is not published yet.

If a required folder is missing, the command **stops**. Do not invent that service.

---

## Each command (analyze-ticket → create-pr)

Same shape for every command: **Does** / **Does not**, then when / input / output / hard gate.

**Every command ends with one next step.** A command that **finished** prints `Next: /<command>` + a few words why — it does **not** run it. A command that stopped for approval, failed the gate, or is **Ready: No** prints **what it needs** instead. Chain: `docs/command-rules.md` rule 16.

---

### `/analyze-ticket`

Two turns: Jira + type + this repo, then Scope + plan after yes. **No code.**

**Does**

- Turn 1: **Type** + Jira headline/description + this repo paths + **Repos** table (`this repo enough` or named remotes + evidence). Confluence only if Jira not enough. If still blocked: **Need from you**. **Stop and confirm.**
- Turn 2 (after **yes**): Scope + **Files to change** table (Repo | File | Change | Why) + plan **sized to type** (Bug/Support = smallest; Story = full Scope)
- Dependent-repo rows are **suggestions** — no edit there; `folder not open — confirm path` if it is not in the workspace
- Marks other Git remotes as **LIMITED** (names them from Jira/AGENTS; does not invent them)
- Asks for URL / paste / PDF only if Confluence **search was needed** and hits were empty or ambiguous
- **Aims for Ready: Yes** — resolves open points from this repo + Jira first; unclear-but-patterned choices become `[ASSUMED — confirm]` defaults, not blockers
- Ready: No **only** for a real **P0** (not derivable **and** hits behaviour / API / data / permissions / security), always with a recommended default
- Asks permission for `/update-context` if a lasting repo rule showed up (does not edit `AGENTS.md` here)

**Does not**

- Write the Scope / plan in Turn 1
- Write code, create files, or mark Ready: Yes in Turn 1
- Search Confluence on every ticket (skip when Jira is enough)
- Crawl a Confluence space or fetch a Jira board
- Invent PRD / SDR / standards when search found nothing
- Add a `/jira-analysis` command
- Ready: Yes while a fetched Confluence page contradicts Jira or questions are open
- Guess files, AC, or a second repo that Jira/this repo did not name
- A file map of folders that do not exist in this repo

| | |
|--|--|
| **When** | Start of every non-trivial ticket in **this** repo |
| **Input** | Jira key. Confluence only if linked or Jira not enough |
| **Output** | Turn 1: Type, Jira facts, repo paths, **Repos** table, gaps. Turn 2: Scope + **Files to change** + plan |
| **Hard gate** | Stop after Turn 1. Turn 2 only after **yes / looks good / go** |

---

### `/cross-repo-ticket`

One Jira, **2+ open repos** → two turns, then **one plan per repo**, N PRs. **Plans only — no code.**

**Does**

- Turn 1: shared Jira + **Repos** table (named remotes + evidence). Confluence only if linked or Jira not enough. If a required folder is missing → **stop**
- Turn 2 (after **yes**): per-repo Scope, **Files to change** table (Repo | File | Change | Why | Depends on), test layers, numbered merge order (producers first)
- Stops if a required folder is **not** in the workspace (says which folders to add)
- Same Jira id on every PR title; consumer PRs get **Depends on** sentences
- If Jira and Confluence **contradict**: ask, stop — do not pick a side
- `/generate-code` only **in the owning repo** after Ready: Yes **for that repo** (re-read that `AGENTS.md`)

**Does not**

- Write per-repo plans in Turn 1
- Generate code, commit, push, or open a PR here
- One Bitbucket PR for two remotes
- Copy SPA files into a DC PR (or the reverse)
- Add all of `C:\ICIMS` “just in case”
- Invent a missing service
- Apply one generic Confluence page as the spec for every remote
- Duplicate the same work in two repos

| | |
|--|--|
| **When** | Analyze leftover LIMITED in other remotes, or reviewer said “combine” |
| **Input** | Jira + **all** involved folders open in the workspace |
| **Output** | Turn 1: shared reading + **Repos** table. Turn 2: N plans (each with **Files to change**) + merge order |
| **Hard gate** | Stop after Turn 1. After plans are approved, `/generate-code` **in that repo** |

Skip if the ticket only changes this repo — use `/analyze-ticket` only.

---

### `/refine-analysis`

Correct the **Turn 2** plan after PM/dev feedback. Chat only.

**Does**

- Takes v1 analysis + bullet corrections
- Outputs v1→v2 changelog, updated Scope, Ready for code
- User corrections win; conflict table if chat ≠ code

**Does not**

- Write code or new files
- Edit `AGENTS.md` (that is `/update-context`)
- Re-run full `/analyze-ticket` unless Jira itself changed
- Start Turn 2 if the **reading** was never accepted (stay on analyze Turn 1)

| | |
|--|--|
| **When** | Scope / files / assumptions in Turn 2 were wrong |
| **Input** | v1 analysis (after Turn 2) + corrections |
| **Output** | Changelog + updated Scope + Ready: Yes/No |
| **Hard gate** | Chat only. No file edits |

---

### `/update-context`

Lasting repo convention → `AGENTS.md` + Copilot mirrors. **Leads.**

**Does**

- Lists the context files it would change → **stop**
- Edits `AGENTS.md` first after **yes**, then Copilot mirrors
- Keeps the rule repo-true for **future** tickets
- After update: later commands **must re-read** `AGENTS.md`

**Does not**

- Encode a Jira id or one-ticket scope
- Replace `/refine-analysis` (wrong plan ≠ new repo rule)
- Run `--overwrite-agents` to “refresh” `AGENTS.md` (use this command instead). `--apply --force --confirm-overwrite` only refreshes commands.
- Edit `AGENTS.md` from `/generate-code` without asking
- Run unless the user asked **or** you asked “May I run `/update-context`?” and they said yes

| | |
|--|--|
| **When** | New API / folder / test rule that should apply to future tickets |
| **Input** | The new rule + where it lives in this repo |
| **Output** | Updated `AGENTS.md`, then mirrors |
| **Hard gate** | File list → **stop**. Edit only after **yes / apply / go** |

---

### `/generate-code`

Implement **IN SCOPE** in **this** repo.

**Does**

- Shows the files and approach → **stop**
- After **yes**: smallest IN SCOPE change, following **current** `AGENTS.md`
- Reuses existing files; no parallel unused helpers
- Puts a public API in the library if hosts need it
- Stops and asks if the plan still has P0 / missing Confluence

**Does not**

- Edit in the first turn (Ready: Yes on the plan is not enough by itself)
- Run before Ready: Yes
- Implement LIMITED leftovers (other remotes)
- Mix kit / scaffold files into the ticket
- Add redundant / unused code or drive-by refactors

| | |
|--|--|
| **When** | After Ready: Yes (analyze or refine) |
| **Input** | Approved plan |
| **Output** | Ticket files only |
| **Hard gate** | Propose → **stop**. Implement only after **yes / apply / go** |

---

### `/generate-unit-tests`

Unit tests only — hooks / utils / one function.

**Does**

- Proposes which tests (paths + assertions) → **stop**
- After **yes**: writes tests for **what this ticket changed**
- Uses this repo’s helper (`test-utils` when Vitest)
- Keeps a failing test if production is wrong (report it; do not patch `src/`)

**Does not**

- Full UI trees (that is `/generate-integration-tests`)
- Browser e2e
- Patch `src/` to go green
- Invent tests when nothing unit-level changed (cite what you checked and stop)
- Extra test files “for completeness” or duplicate coverage already next to the same unit

| | |
|--|--|
| **When** | After code, if hooks / utils / functions changed |
| **Input** | Changed units |
| **Output** | Unit tests + quality-report numbers from this run |
| **Hard gate** | Propose tests → **stop**. Write only after **yes** |

---

### `/generate-integration-tests`

Component + provider + MSW (wired together). Same runner as unit. Different **scope**.

**Does**

- Proposes which component tests + assertions → **stop**
- After **yes**: renders real component/provider, hits the MSW seam, asserts public behaviour / refs
- Keeps a failing test if production is wrong

**Does not**

- Mix with `/generate-unit-tests` (hooks/utils belong there)
- Browser e2e
- Invent MSW if this repo has no that pattern — cite and ask
- Patch `src/` to go green

| | |
|--|--|
| **When** | After unit, if UI / provider / public ref changed |
| **Input** | Changed components |
| **Output** | Integration tests, same runner as unit |
| **Hard gate** | Propose tests → **stop**. Write only after **yes** |

---

### `/generate-e2e-tests`

Browser e2e — **only if this repo already has** Playwright / Cypress / Selenium.

**Does**

- Reads `package.json` + looks for `test/`, `e2e/`, Playwright/Cypress config **first**
- If a runner exists: proposes specs → **stop** → writes after **yes** (this ticket’s flow only)
- If none: stops with evidence; e2e belongs in the **host SPA** (or the repo that has the runner)

**Does not**

- Add Playwright “because every app needs e2e”
- Create `test/`, Playwright configs, or fake automation in a DC library with no runner
- Change production or `.skip` a spec to go green
- Say N/A without citing what you searched

| | |
|--|--|
| **When** | User flow this ticket owns **and** this repo already has the runner |
| **Input** | Flow in **this** repo |
| **Output** | E2e specs — or stop with evidence of no runner |
| **Hard gate** | Propose specs → **stop**. Write only after **yes** |

---

### `/quality-gate`

Run **this** repo’s quality scripts and report pass/fail. **Not** a code review.

**Does**

- Re-reads live `package.json` every time (scripts can change)
- Runs lint / format-if-present / test / build that **exist**; skips missing ones
- Runs **dependency advisories** (lockfile CVEs, high/critical only, **60s max**). Timeout / no network = skipped, not fail. Does not `yarn install`. Does not run Veracode.
- Outputs a pass/fail table. If all pass: ready for `/code-review` → **stop**
- If any fail: table + proposed fixes → **stop**. **Fix** only after **yes**. **Continue despite fail** only if they say so **explicitly** (“continue anyway”)

**Does not**

- Invent Prettier, `sonar-scanner`, Veracode, or Snyk (Sonar / org SAST = CI after push unless a script exists)
- Mix with `/code-review` (do not run lint/test here **and** review files)
- Fix or continue in Turn 1
- Treat “yes”, `/code-review`, or `/create-pr` as a silent waive (`yes` alone = fix, not waive)
- Fail the gate on low/moderate advisories, or stall waiting on the registry

| | |
|--|--|
| **When** | After tests, **before** `/code-review` |
| **Input** | Live `package.json` |
| **Output** | Table: lint / format / test / build / dependency advisories / Sonar. Failures + proposed fixes if any |
| **Hard gate** | Report first. Fix after **yes**. Waive only on explicit “continue anyway” |

---

### `/code-review`

Ticket files vs base + `AGENTS.md`. Findings only.

**Does**

- Reviews the ticket-file diff vs the PR base
- Comments with `file:line`
- Requires `/quality-gate` passed this session **or** an explicit continue-despite-fail
- Records waived gate failures in the review

**Does not**

- Run lint / test / build (that is `/quality-gate`)
- Treat this command as a waive of a failed gate
- Edit files to “fix” findings in the same turn
- Pretend review happened if the gate was skipped
- Paste the review checklist into `/final-report`

| | |
|--|--|
| **When** | After `/quality-gate` passed **or** explicit waive, **before** `/final-report` |
| **Input** | Diff vs default branch |
| **Output** | Approve / comments with `file:line` |
| **Hard gate** | If gate was not run this session, stop and tell them to run it first |

---

### `/final-report`

Shareable delivery record. **Not** a postmortem (those are for incidents).

**Does**

- Writes measured tests, coverage, review findings, LIMITED leftovers
- Saves `docs/reports/<TICKET>-…md` only if the user asks to save
- Uses real numbers from this run (e.g. 83/83 if you ran it)

**Does not**

- `git commit` or `git push`
- Invent tokens / % / sample charts
- Run before `/code-review`
- Open a PR (next is `/push-code` then `/create-pr`)

| | |
|--|--|
| **When** | After `/code-review` |
| **Input** | This run’s test output, coverage, review findings |
| **Output** | Report markdown — measured numbers only |
| **Hard gate** | Chat (and optional save). No product-code edits |

---

### `/push-code`

Pushes **this feature branch** to origin. Next command is `/create-pr`.

**Does**

- Lists every path in `git diff --name-only {{PR_BASE}}...HEAD` (and `@{u}..HEAD` if upstream exists)
- Classifies each file: ticket vs context/kit vs report/md extra vs junk vs secret
- Shows **Will push** vs **Will ignore**, commits, and the exact `git push` → **stop** (you can drop files **now**)
- After **yes:** `git fetch` → `git pull --ff-only` (this branch only) → `git push -u origin HEAD` (only “Will push” rows)
- Prints the remote branch URL and tells them to run `/create-pr`

**Does not**

- Push unasked `.md` (`AGENTS.md`, commands, kit docs), `.scaffold-ai-context/`, `docs/reports/`, coverage, secrets, or mixed kit+ticket
- `git add` leftover local files that are not in the ticket commits
- Merge `origin/master` (or this repo’s PR base)
- Open or merge a PR
- `--force`
- Run while checked out on `master` / `develop` / the PR base (refuses; ask for a `feat/<TICKET>-…` branch)
- Continue if kit/md/junk is already committed (stop; propose a ticket-only branch)
- Continue if `pull --ff-only` fails (stop; do not rebase)
- Use GitHub `gh` (this org is Bitbucket)

| | |
|--|--|
| **When** | After `/final-report`, before `/create-pr` |
| **Input** | Checked out on a feature branch (not the PR base); ticket files only |
| **Output** | Branch on `origin`; ready for `/create-pr` |
| **Hard gate** | **Will push** vs **Will ignore** → **stop**. Push only after **yes / apply / go** |

---

### `/create-pr`

Opens **one** Bitbucket PR: **feature branch → PR base** (job-dc: `master`). Creating the PR is **not** merging it.

**Does**

- Drafts branch, title, body (Summary, Scope, Test plan, Risk, AI validation) → **stop**
- After **yes:** creates the PR with Bitbucket REST (`BITBUCKET_TOKEN`) or GitLens
- Requires `/quality-gate` passed this session **or** an explicit waive (list waived failures in the body)
- If the branch mixes ticket + kit/docs: **proposes** a new `feat/<TICKET>-…` from the PR base — does not create it until yes
- If token/GitLens is missing: prints the Bitbucket create URL and **stops** (does not fake a PR)

**Does not**

- `git merge origin/master` (or the PR base) into the feature branch
- Click Merge / decline the PR
- Push (if the branch is not on origin: **stop** and tell them `/push-code` first)
- Run while checked out on the PR base
- Open the PR in the first turn
- Open a PR on a failed gate without an explicit waive
- `gh pr create` (wrong host — this org is Bitbucket)

| | |
|--|--|
| **When** | After `/push-code` (branch already on origin) |
| **Input** | Ticket-only feature branch on origin; PR base from `AGENTS.md` |
| **Output** | Bitbucket PR URL |
| **Hard gate** | Draft title/body → **stop**. Create only after **yes / apply / go** |

---

### `/address-review`

Reviewer comments after `/create-pr`. Same command to **re-verify** after a push.

**Does**

- Turn 1: classify each comment (valid / invalid / partial) with a cited path → **stop**
- Turn 2 (after **yes**): fix **only** the rows they approved, in one pass, on the ticket branch
- If they asked to push: run **`/push-code`** (no merge of the PR base)
- Offers a short reply they can paste on the PR
- Re-run anytime with new comments (or `/code-review` vs the PR base)

**Does not**

- Analyze and edit in the same turn
- Implement every comment (suggested patches can be **wrong**)
- Apply a suggested patch that undoes the ticket
- Auto-push
- Merge `origin/master` unless they asked to rebase onto latest base
- Copy SPA files into a DC PR (other remotes = LIMITED → `/cross-repo-ticket`)

| | |
|--|--|
| **When** | Comments on the PR, or you want to check the branch again |
| **Input** | PR URL + **pasted comments** (URL-only often fails SSO) |
| **Output** | Turn 1: table. Turn 2: fixes in this repo; optional push; paste-ready reply |
| **Hard gate** | Classify first → **stop**. Fix only after **yes / apply / go** |

---

## Global do / don’t (all commands)

| Do | Don’t |
|----|--------|
| Open the owning repo (or all involved folders for cross-repo) | Parent `AGENTS.md` under `C:\ICIMS` that writes all code |
| Scope contract before generate-code | Code from Jira paste alone; plan in analyze Turn 1 |
| N remotes that change → N PRs | One PR for two Git remotes |
| N/A only with cited `package.json` / path | Invent e2e, Prettier, `sonar-scanner`, files, or closed SPAs |
| Keep failing new tests | Patch production to go green |
| Fill `[CONFIRM]`; human review | `--overwrite-agents` on rich job-dc / application-spa / prime `AGENTS.md` |
| Propose Preview (will apply vs ignore), then wait for **yes** | Create/edit/push in the same turn as the analysis |
| Ask when info is missing; smallest IN SCOPE change | Invent Confluence; redundant files; edit `AGENTS.md` without asking |
| `/push-code` then `/create-pr` (create does not merge) | Merge `master` in create-pr; `gh pr create` for Bitbucket; push unasked `.md` / kit |

---

## Quick order (board)

```
/analyze-ticket Turn 1 (Jira + Repos table; Confluence only if needed) → stop
  user accepts / corrections
/analyze-ticket Turn 2 (Scope + plan)
  leftover other repos? → /cross-repo-ticket (same two turns)
  scope wrong?          → /refine-analysis
Ready: Yes              → /generate-code
                        → /generate-unit-tests
                        → /generate-integration-tests
                        → /generate-e2e-tests   (only if runner exists)
                        → /quality-gate         (stop if fail; fix after yes or explicit continue-despite-fail)
                        → /code-review
                        → /final-report
                        → /push-code
                        → /create-pr
Reviewer comments        → /address-review   (analyze; approve; re-run after push)
Lasting rule (leads)    → /update-context
```
