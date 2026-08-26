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
</style>

<div class="cover">
<h1>Slash commands playbook — analyze-ticket to create-pr</h1>
<p>Each command: purpose · input · steps · do / don’t · when to skip · execution plan</p>
</div>

Same commands in **Cursor**, **Claude**, and **Copilot**. Always-on context: root `AGENTS.md` (not a slash command).

**Every command:** read **this** repo first (`package.json`, folders, `AGENTS.md`). Do not invent files. Do not say N/A without a cited path.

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
**Cons:** hallucination not gone; tokens not measured; other repo must be **open**; N remotes → N PRs; `--force` can wipe rich `AGENTS.md`.

---

## Step-by-step execution plan (single repo)

Do these in order. Skip a test command only with **evidence** (no runner / no files in that layer).

<div class="flow-v">
  <div class="vstep"><strong>1. Open this repo</strong> as the Cursor workspace root (not all of C:\ICIMS).</div>
  <div class="vstep"><strong>2. /analyze-ticket Turn 1</strong> — paste Jira key. Fetch only linked Confluence pages (or paste one page). Restate AC/gaps. <strong>Stop.</strong> No plan yet. Jira is often ~30% of the spec.</div>
  <div class="vstep"><strong>3. Accept or correct</strong> — yes / looks good / corrections. Then <strong>Turn 2</strong>: Scope contract + plan. Reject a plan with no OUT OF SCOPE. Guess = [INFERRED — CONFIRM].</div>
  <div class="vstep"><strong>4. Other remotes?</strong> If LIMITED names other repos: add those folders → <code>/cross-repo-ticket</code> (same two turns; see plan B). Else continue here.</div>
  <div class="vstep"><strong>5. Wrong plan?</strong> <code>/refine-analysis</code> with v1 + corrections (after Turn 2). Do not edit AGENTS.md for one ticket.</div>
  <div class="vstep"><strong>6. Ready: Yes?</strong> Then <code>/generate-code</code>. If Ready: No, stop.</div>
  <div class="vstep"><strong>7. /generate-unit-tests</strong> if hooks/utils changed.</div>
  <div class="vstep"><strong>8. /generate-integration-tests</strong> if component/provider/ref changed.</div>
  <div class="vstep"><strong>9. /generate-e2e-tests</strong> only if this repo already has Playwright/Cypress/Selenium.</div>
  <div class="vstep"><strong>10. /quality-gate</strong> — re-read <code>package.json</code> (scripts can change). Run lint / format if present / test / build. Table of pass/fail. If fail: propose fixes, <strong>stop</strong>. Fix after yes, <strong>or</strong> continue despite fail only if they say so explicitly. Do not invent Prettier or <code>sonar-scanner</code>.</div>
  <div class="vstep"><strong>11. /code-review</strong> — ticket files vs base. Do not run lint/test here.</div>
  <div class="vstep"><strong>12. /final-report</strong> — after review. Measured tests only.</div>
  <div class="vstep"><strong>13. /create-pr</strong> — one Git remote = one Bitbucket PR. Ticket files only. <code>/quality-gate</code> passed <strong>or</strong> explicit waive.</div>
  <div class="vstep"><strong>14. /address-review</strong> — if reviewers comment. Paste comments. Analysis first; fix after you approve. Re-run after push to re-verify.</div>
</div>

**Lasting repo rule (not a ticket):** `/update-context` (leads). Not a re-scaffold.

---

## Step-by-step execution plan (2 or more repos)

Example: 5 remotes that change → **5 PRs**. Same Jira on every title.

1. Add **only** the folders this Jira needs (File → Add Folder to Workspace).  
2. `/cross-repo-ticket` + Jira (+ linked Confluence). Turn 1 reading → **stop** → Turn 2 per-repo plans after yes.  
3. Get **one plan per repo** + numbered merge order (libraries first, SPAs last).  
4. For **each** changing repo: Ready: Yes → `/generate-code` **in that repo** → tests → `/quality-gate` → `/code-review` → `/final-report` → `/create-pr`.  
5. Link all PR URLs on the Jira. Consumer PRs say **Depends on** producer PRs.  
6. Merge producers first. Do not merge a SPA that calls an API that is not published yet.

If a required folder is missing, the command **stops**. Do not invent that service.

---

## Each command (analyze-ticket → create-pr)

### `/analyze-ticket`

| | |
|--|--|
| **Purpose** | Two turns: Jira + linked Confluence **reading**, then Scope + plan after yes. **No code.** |
| **When** | Start of every non-trivial ticket in **this** repo |
| **Input** | Jira key. Confluence: linked pages, else search from Jira text — not a board or space |
| **Output** | **Turn 1:** restated AC, Jira vs Confluence, questions. **Turn 2 (after yes):** Phase A/B/C, Scope contract, file map, P0, Ready: Yes/No |

**How to use:** open this repo → run command → paste Jira key → accept or correct the reading → then get Scope + plan.

**Do:** stop after Turn 1; linked Confluence first, else search from Jira text; ask URL / paste / PDF only if search is empty/ambiguous.  
**Don’t:** crawl a space; invent PRD/SDR; write the plan in Turn 1; treat Jira as 100% of the spec; add `/jira-analysis`.

---

### `/cross-repo-ticket`

| | |
|--|--|
| **Purpose** | One Jira, **2+ open repos** → two turns, then one plan each, N PRs |
| **When** | Analyze leftover LIMITED in other remotes, or reviewer said “combine” |
| **Input** | Jira + all involved folders in the workspace |
| **Output** | **Turn 1:** shared reading + repo list. **Turn 2 (after yes):** per-repo scope, merge order, Depends-on sentences |

**How to use:** add folders → run command → paste Jira → accept reading → do **not** generate a mixed patch.

**Do:** Turn 1 **stop**; stop if a required folder is missing; producers first.  
**Don’t:** plan in Turn 1; add all of `C:\ICIMS`; one Bitbucket PR for two remotes; copy SPA files into a DC PR.

---

### `/refine-analysis`

| | |
|--|--|
| **Purpose** | Correct v1 after PM/dev feedback. **No code. No AGENTS.md.** |
| **When** | Scope/files/assumptions in Turn 2 were wrong |
| **Input** | v1 analysis (after Turn 2) + bullet corrections |
| **Output** | v1→v2 changelog, updated Scope, Ready for code |

**Do:** user corrections win; conflict table if chat ≠ code.  
**Don’t:** re-run full analyze unless Jira changed; put one-ticket scope into `AGENTS.md`.

---

### `/update-context`

| | |
|--|--|
| **Purpose** | Lasting convention → `AGENTS.md` + Copilot mirrors |
| **When** | Leads — new API/folder/test rule that should apply to **future** tickets |
| **Input** | The new rule + where it lives in this repo |
| **Output** | Updated `AGENTS.md` first, then mirrors |

**Do:** leads only; keep it repo-true.  
**Don’t:** encode a Jira id; use this instead of `/refine-analysis`; `--force` scaffold to “refresh” rules.

---

### `/generate-code`

| | |
|--|--|
| **Purpose** | Implement IN SCOPE in **this** repo |
| **When** | After **Ready: Yes** (analyze or refine) |
| **Input** | Approved plan |
| **Output** | Ticket files only — follow `AGENTS.md` |

**Do:** smallest change; public API in the library if hosts need it. Propose files → **stop** → implement after **yes**.  
**Don’t:** edit in the first turn; run before Ready: Yes; implement LIMITED leftovers; mix kit files into the ticket.

---

### `/generate-unit-tests`

| | |
|--|--|
| **Purpose** | Unit tests only (hooks / utils / one function) |
| **When** | After code, if logic changed |
| **Input** | Changed units |
| **Output** | Tests using this repo’s helper (`test-utils` when Vitest) |

**Do:** only what this ticket changed; keep a failing test if production is wrong.  
**Don’t:** full UI trees; e2e; patch `src/` to go green.

---

### `/generate-integration-tests`

| | |
|--|--|
| **Purpose** | Component + provider + MSW (wired together) |
| **When** | After unit, if UI/provider/public ref changed |
| **Input** | Changed components |
| **Output** | Integration tests, same runner as unit |

**Do:** assert public behaviour / refs.  
**Don’t:** mix with unit command; invent MSW if the repo has no that pattern — cite and ask.

---

### `/generate-e2e-tests`

| | |
|--|--|
| **Purpose** | Browser e2e (Playwright / Cypress / Selenium) |
| **When** | **Only if** `package.json` already has that runner |
| **Input** | User flow this ticket owns in **this** repo |
| **Output** | E2e specs — or stop with evidence of no runner |

**Do:** check `package.json` first; DC libs usually have **no** e2e (send host leftover).  
**Don’t:** add Playwright “because every app needs e2e.”

---

### `/quality-gate`

| | |
|--|--|
| **Purpose** | Run this repo’s quality scripts and report pass/fail |
| **When** | After tests, **before** `/code-review` |
| **Input** | Live `package.json` (re-read every time — scripts can change) |
| **Output** | Table: lint / format-if-present / test / build / Sonar. If fail: proposed fixes, **stop** |

**Do:** use current scripts; skip missing ones; **stop** if fail; **fix** after yes; **continue despite fail** only on explicit waive (“continue anyway”).  
**Don’t:** invent Prettier or `sonar-scanner`; mix with `/code-review`; edit or continue in Turn 1; treat “yes” or `/code-review` as a waive.

---

### `/code-review`

| | |
|--|--|
| **Purpose** | Ticket files vs base + `AGENTS.md` |
| **When** | After `/quality-gate` passed **or** explicit waive, **before** `/final-report` |
| **Input** | Diff vs default branch |
| **Output** | Approve / comments with `file:line` — not a pasted checklist |

**Do:** findings only; require `/quality-gate` passed this session **or** an explicit continue-despite-fail.  
**Don’t:** run lint/test/build here; treat `/code-review` as a waive; pretend review happened; paste the review checklist into the report.

---

### `/final-report`

| | |
|--|--|
| **Purpose** | Delivery evidence after review |
| **When** | After `/code-review` |
| **Input** | This run’s test output, coverage, review findings |
| **Output** | `docs/reports/<TICKET>-…md` — measured numbers only |

**Do:** 83/83 if you ran it; LIMITED leftovers; omit tokens if unmeasured.  
**Don’t:** invent %; sample charts; report before review.

---

### `/create-pr`

| | |
|--|--|
| **Purpose** | Open **one** Bitbucket PR for **this** remote |
| **When** | After `/final-report` |
| **Input** | Ticket-only branch; PR base from `AGENTS.md` |
| **Output** | PR with Summary, Scope, Test plan, Risk; Depends-on if consumer |

**Do:** draft title/body → **stop** → after **yes**, `git fetch` + pull this branch + merge PR base, then push (no force) → open PR; same Jira id; ticket files only; if mixed branch, new `feat/<TICKET>-…` from base. `/quality-gate` passed **or** explicit waive.  
**Don’t:** open the PR in the first turn; open a PR on a failed gate without an explicit waive; invent `sonar-scanner` or CI jobs; push a stale branch; force-push through conflicts; `gh pr create` for Bitbucket; mix `AGENTS.md`/scaffold into a product PR; merge consumer before producer.

---

### `/address-review`

| | |
|--|--|
| **Purpose** | Handle **reviewer comments** after `/create-pr`. Same command to **re-verify** after a push. |
| **When** | Comments on the PR, or you want to check the branch again |
| **Input** | PR URL + **pasted comments** (MCP optional; URL-only often fails SSO) |
| **Output** | Turn 1: classified list (valid / invalid / partial). Turn 2 (after **yes**): code fixes in **this** repo; optional push; paste-ready PR reply |

**How to use:** paste comments → classify → **stop** → after approval, fix this repo → tests → if they asked to push: fetch / pull / merge PR base first (stop on conflicts) → push **only if asked**.

**Do:** ticket branch only; re-run after push.  
**Don’t:** analyze and edit in the same turn; implement every comment; apply a suggested patch that undoes the ticket; auto-push; copy SPA files into a DC PR.

---

## Global do / don’t (all commands)

| Do | Don’t |
|----|--------|
| Open the owning repo (or all involved folders for cross-repo) | Parent `AGENTS.md` under `C:\ICIMS` that writes all code |
| Scope contract before generate-code | Code from Jira paste alone; plan in analyze Turn 1 |
| N remotes that change → N PRs | One PR for two Git remotes |
| N/A only with cited `package.json` / path | Invent e2e, Prettier, `sonar-scanner`, files, or closed SPAs |
| Keep failing new tests | Patch production to go green |
| Fill `[CONFIRM]`; human review | `--force` on rich job-dc / prime `AGENTS.md` |
| Propose in chat, then wait for **yes** | Create/edit/push in the same turn as the analysis |
| Fetch + pull + merge PR base before push | Push a stale branch; force-push through conflicts |

---

## Quick order (board)

```
/analyze-ticket Turn 1 (Jira + linked Confluence) → stop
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
                        → /create-pr
Reviewer comments        → /address-review   (analyze; approve; re-run after push)
Lasting rule (leads)    → /update-context
```
