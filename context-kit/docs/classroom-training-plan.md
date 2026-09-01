---
body_class: doc
pdf_options:
  format: A4
  printBackground: true
  displayHeaderFooter: true
  headerTemplate: '<div></div>'
  footerTemplate: '<div style="font-size:8pt;color:#5b6b7a;width:100%;padding:0 14mm;font-family:Segoe UI,Calibri,sans-serif;"><span>AI Context Kit · classroom + manager demo</span><span style="float:right;">Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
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
.flow, .metrics, .swim, .scope4 { page-break-inside: avoid; }
.flow { display: flex; flex-wrap: wrap; align-items: stretch; gap: 3pt; margin: 8pt 0 12pt; }
.step { flex: 1 1 72pt; background: #0b3a5b; color: #fff; padding: 8pt 6pt; border-radius: 4pt; text-align: center; font-size: 8pt; line-height: 1.3; }
.step .n { display: block; font-size: 7pt; opacity: 0.75; margin-bottom: 2pt; }
.step.go { background: #1a7a8c; }
.step.warn { background: #b45309; }
.arrow { display: flex; align-items: center; color: #1a7a8c; font-weight: 700; font-size: 12pt; padding: 0 1pt; }
.flow-v { margin: 8pt 0 12pt; }
.vstep { background: #f4f8fa; border-left: 4px solid #1a7a8c; padding: 6pt 10pt; margin: 0 0 4pt; border-radius: 0 4pt 4pt 0; font-size: 9.5pt; }
.vstep strong { color: #0b3a5b; }
.metrics { display: flex; gap: 8pt; margin: 8pt 0 12pt; }
.metric { flex: 1; background: #e8f4f7; border-top: 4px solid #1a7a8c; padding: 10pt; border-radius: 0 0 4pt 4pt; }
.metric .n { font-size: 15pt; font-weight: 700; color: #0b3a5b; line-height: 1.2; }
.metric .l { font-size: 8.5pt; color: #5b6b7a; margin-top: 2pt; }
.metric.no { background: #fef3c7; border-top-color: #d97706; }
.metric.no .n { color: #92400e; font-size: 11pt; }
.swim { display: flex; gap: 10pt; margin: 8pt 0 12pt; }
.lane { flex: 1; border: 1px solid #d5dee6; border-radius: 4pt; overflow: hidden; }
.lane h4 { margin: 0; background: #0b3a5b; color: #fff; padding: 6pt 8pt; font-size: 10pt; font-weight: 600; }
.lane.qa h4 { background: #1a7a8c; }
.lane ul { margin: 8pt 8pt 10pt; padding-left: 16pt; font-size: 9pt; }
.scope4 { display: flex; gap: 6pt; margin: 8pt 0 12pt; }
.sc { flex: 1; padding: 8pt 6pt; border-radius: 4pt; font-size: 8.5pt; color: #fff; }
.sc b { display: block; font-size: 9.5pt; margin-bottom: 2pt; }
.sc.in { background: #0b3a5b; }
.sc.out { background: #5b6b7a; }
.sc.lim { background: #1a7a8c; }
.sc.irr { background: #94a3b8; }
.cap { font-size: 8.5pt; color: #5b6b7a; margin: -4pt 0 10pt; }
.ex { background: #fff; border: 1px dashed #1a7a8c; padding: 6pt 10pt; margin: 4pt 0 10pt; border-radius: 4pt; font-size: 9pt; }
.ex b { color: #0b3a5b; }
</style>

<div class="cover">
<h1>AI Context Kit — classroom + manager demo</h1>
<p>How the kit is used in real Dev and QA work · step-by-step ticket path with simple examples · measured metrics only (ATS-131433)</p>
</div>

**Audience:** frontend developers, QA, and engineering managers.  
**Kit location:** `C:\ICIMS\ai-context-kit` (clone once; run against other repos).  
**Rule for the room:** only measured numbers. Do not claim token savings or “AI is 90% accurate.”

**Give attendees:** this PDF + `ai-workflow-phases.pdf` + `slash-commands-playbook.pdf` + ATS-131433 final report PDF.

---

## 1. What this kit is (and is not)

**It is:** repo-local rules (`AGENTS.md`) plus the **same slash commands** for Cursor, Claude, and Copilot, so AI follows *this* repo instead of generic ChatGPT.

**It is not:** a magic generator that sees every ATS repo, a token dashboard, or a replacement for code review.

After this class, each person should be able to:

1. Scaffold context on **one** repo (`--apply`; refresh with `--force --confirm-overwrite`; never `--overwrite-agents` on job-dc / application-spa / prime).  
2. Run the ticket path in **that** repo.  
3. If another repo is needed: **open it and check files** — do not use one parent agent that writes all the code.

---

## 2. How the kit is used (manager view)

Once per repo (setup) is separate from every ticket (daily work).

<div class="flow">
  <div class="step"><span class="n">ONCE</span>Clone kit</div>
  <div class="arrow">→</div>
  <div class="step"><span class="n">ONCE</span>Scaffold --apply</div>
  <div class="arrow">→</div>
  <div class="step"><span class="n">ONCE</span>Fill [CONFIRM]</div>
  <div class="arrow">→</div>
  <div class="step go"><span class="n">EVERY TICKET</span>Analyze → code → tests → gate → review → report → push → PR</div>
</div>
<p class="cap">Setup is a lead/dev task. Daily work is the same path for Dev and QA evidence.</p>

### Real-time work — Dev vs QA

<div class="swim">
  <div class="lane">
    <h4>Developers (build)</h4>
    <ul>
      <li>Open <strong>one repo</strong> in Cursor</li>
      <li><code>/analyze-ticket</code> — Turn 1 reading, <strong>stop</strong>; Turn 2 Scope after yes</li>
      <li>Wrong plan? <code>/refine-analysis</code> (not a new guess)</li>
      <li><code>/generate-code</code> only after Ready: Yes</li>
      <li>Unit then integration on <em>changed</em> files</li>
      <li><code>/quality-gate</code> (lint/test/build + fast dependency advisories) then <code>/code-review</code> then <code>/final-report</code></li>
      <li><code>/push-code</code> then <code>/create-pr</code> — create does <strong>not</strong> merge</li>
    </ul>
  </div>
  <div class="lane qa">
    <h4>QA (prove it)</h4>
    <ul>
      <li>Read Scope + <strong>test-scope</strong> from analyze (what to test / N/A)</li>
      <li>Check unit + integration actually ran (paths in report)</li>
      <li>E2e only if this repo already has a runner</li>
      <li><code>/final-report</code> = pass/fail, coverage, leftovers</li>
      <li>LIMITED leftover = follow-up (e.g. host SPA) — not “done”</li>
      <li>Manual QA / explore still required — kit does not replace QA</li>
    </ul>
  </div>
</div>

**What managers can say this buys**

- Same path for every developer — not 10 different ChatGPT prompts.  
- Scope is visible before coding (IN / OUT / LIMITED).  
- QA gets a report with **measured** tests, not a “looks done” chat.  
- Cross-repo work is labelled leftover, not silently faked.

---

## 3. Benefits, pros, and cons

### Benefits (why we use it)

- AI follows **this repo** (`AGENTS.md` + `package.json`) instead of generic ChatGPT.  
- Same slash commands in **Cursor, Claude, and Copilot**.  
- **Scope contract** stops “fix the whole ATS in one chat.”  
- Leftovers labelled **LIMITED** instead of fake code for a closed repo.  
- Shared path: analyze → code → tests → gate → review → report → push → PR.  
- Scaffold detects stack so each frontend repo gets the right pack (DC vs SPA, Vitest, e2e or none).

### Pros

| Pro | Detail |
|-----|--------|
| Fewer wrong files / tools | Example: no Playwright in a library that has none |
| Same workflow for every developer | Commands, not personal prompt paste |
| Skip existing on apply | `--apply` does not overwrite a rich `AGENTS.md`. Refresh commands: `--apply --force --confirm-overwrite` |
| Honest leftovers | Host SPA / other DC called out, not invented |
| Tests stay honest | New tests do not patch `src/` to go green |
| Human still owns truth | Fill `[CONFIRM]`; lead reviews; PR review required |

### Cons (say these in class — do not hide them)

| Con | Detail |
|-----|--------|
| Does **not** kill hallucination | Wrong APIs / wrong tests still possible. Review + tests required |
| Tokens **not proven cheaper** | Context can cost more up front; retries may drop. We did not measure |
| One repo at a time | Does not auto-read all of `C:\ICIMS`. Other repo must be **open** to compare |
| Setup cost | Scaffold + fill `[CONFIRM]` + checklist before the first ticket |
| Can go stale | If `AGENTS.md` is wrong, AI follows the wrong rule — use `/update-context` |
| Two Git repos ≠ one PR | Same Jira still needs two Bitbucket PRs |
| `--overwrite-agents` is dangerous | Replaces rich `AGENTS.md`. Do not use on job-dc / application-spa / prime. Refresh commands with `--apply --force --confirm-overwrite` instead |
| Not a QA replacement | Does not replace manual QA, code review, or incident process |

**Without vs with (one-slide view)**

| Without the kit | With the kit |
|-----------------|--------------|
| AI invents Playwright, routers, wrong folders | Reads `package.json` + `AGENTS.md` first |
| First plan is the whole product | **Scope contract** (IN / OUT / LIMITED / IRRELEVANT) |
| Green tests by rewriting product code | Tests do **not** patch `src/` to go green |
| “Looks done” with no evidence | `/final-report` = files, tests, review, leftovers |
| Every developer uses a different prompt | Same commands in Cursor, Claude, and Copilot |

---

## 4. Classroom agenda (90 minutes)

| Time | Topic | What the trainer does |
|------|--------|------------------------|
| 0–10 min | What this is + **Dev vs QA diagram** | §1–2 live: one repo `AGENTS.md` + swim lanes |
| 10–20 min | Benefits, **pros and cons** | Walk §3. Do not skip cons |
| 20–35 min | Proof + **metrics cards** | ATS-131433: v1→v2, 83/83, LIMITED leftover |
| 35–50 min | Setup flowchart (hands-on) | Dry-run then `--apply`. Refresh: `--force --confirm-overwrite`. Never `--overwrite-agents` on job-dc |
| 50–75 min | Ticket path + **simple example** | Execution plan §7A + worked example §7D; each command do/don’t; `/analyze-ticket` live |
| 75–85 min | Many-repos flowchart | Repo by repo. Two PRs. Both folders open to compare |
| 85–90 min | Q&A | Section 12 table |

---

## 5. Why we use a Scope contract

`/analyze-ticket` **Turn 2** and `/refine-analysis` **must** produce a Scope contract **before any code**. Turn 1 is reading only.

| Label | Meaning | Example |
|-------|---------|---------|
| **IN SCOPE** | Implement in this ticket, **this repo** | Add `deselectByIds` in job-dc |
| **OUT OF SCOPE** | Do not touch | Rewrite the host SPA in the same PR |
| **LIMITED** | Partial, other repo, or follow-up | Host SPA must call the new ref on success |
| **IRRELEVANT** | Mentioned in Jira; no work | Unrelated analytics note |

<div class="scope4">
  <div class="sc in"><b>IN SCOPE</b>This ticket, this repo — implement</div>
  <div class="sc out"><b>OUT OF SCOPE</b>Do not touch (must be listed)</div>
  <div class="sc lim"><b>LIMITED</b>Other repo / host / follow-up</div>
  <div class="sc irr"><b>IRRELEVANT</b>Mentioned — no work</div>
</div>
<p class="cap">Reject a plan with no OUT OF SCOPE — it is almost always too wide.</p>

**Why this helps**

- Stops “fix the whole ATS in one chat.”  
- Makes leftovers visible (host SPA, other DC) instead of invented files.  
- Gives PM/dev a chance to correct v1 with `/refine-analysis` before `/generate-code`.  
- Reject a plan that has **no OUT OF SCOPE** — it is almost always too wide.

Guesses must be marked **`[INFERRED — CONFIRM]`**. If the other repo is not open, label that work LIMITED and ask — do not invent the other service.

---

## 6. Setup steps (hands-on in class)

<div class="flow-v">
  <div class="vstep"><strong>1. Dry-run</strong> — profile + file plan only (no writes)</div>
  <div class="vstep"><strong>2. Apply</strong> — write files; skip anything that already exists</div>
  <div class="vstep"><strong>3. Open that repo</strong> as Cursor workspace root (not all of C:\ICIMS)</div>
  <div class="vstep"><strong>4. Fill [CONFIRM]</strong> in AGENTS.md → checklist → lead commits context only</div>
</div>

### 6.1 Prerequisites

- Node.js on PATH  
- Kit cloned: `C:\ICIMS\ai-context-kit`  
- Target repo path (example: `C:\ICIMS\my-repo`)  
- Know if the target is a **DC library** or an **SPA**

### 6.2 Run the scaffold (PowerShell)

```powershell
cd C:\ICIMS\ai-context-kit\context-kit\scaffold

# Step 1 — Dry-run (profile + file plan only, no writes)
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo

# Step 2 — First time (writes missing files only)
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply

# Step 3 — Refresh commands from the kit (keeps AGENTS.md)
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply --force --confirm-overwrite
```

Same for this org’s two consumers:

```powershell
node scaffold-ai-context.mjs --repo C:\ICIMS\job-dc --apply --force --confirm-overwrite
node scaffold-ai-context.mjs --repo C:\ICIMS\application-spa --apply --force --confirm-overwrite
```

Windows wrapper (same thing):

```powershell
.\scaffold-ai-context.ps1 -RepoPath C:\ICIMS\my-repo
.\scaffold-ai-context.ps1 -RepoPath C:\ICIMS\my-repo -Apply
.\scaffold-ai-context.ps1 -RepoPath C:\ICIMS\my-repo -Apply -Force -ConfirmOverwrite
```

<div class="ex">
<b>Example:</b> Target is <code>C:\ICIMS\job-dc</code>. Dry-run prints the profile (DC + Vitest, no Playwright). <code>--apply</code> writes commands if they are missing. To <strong>update</strong> existing command files after a kit change, use <code>--apply --force --confirm-overwrite</code>. That still <strong>keeps</strong> the rich <code>AGENTS.md</code>.
</div>

<div class="callout warn">
<strong>Do not use --overwrite-agents on job-dc, application-spa, or prime-activation-spa</strong><br/>
<code>--force</code> requires <code>--confirm-overwrite</code> and still keeps <code>AGENTS.md</code>. Use <code>--overwrite-agents</code> only on an empty or throwaway repo.
</div>

### 6.3 After apply (required)

1. Open the **target repo** as the Cursor workspace root (not the whole `C:\ICIMS` folder).  
2. Fill every **`[CONFIRM]`** in `AGENTS.md`.  
3. Walk `context-kit/checklist-new-repo.md`.  
4. Commit **context files only** when a lead approves — never mixed with a product ticket.

### 6.4 What the script is for

Without a script, every repo would be hand-copied. The script **detects the stack** (`package.json`, Storybook, e2e tools) and writes the thin pack: commands + `AGENTS.md` templates. `--apply` does **not** overwrite files that already exist. Skills are optional (0–3); the script only *suggests* them.

---

## 7. Ticket path (daily work)

Context files apply in every phase. You **invoke** the commands. **Hard gate:** Preview (**will apply** vs **will ignore**) → **stop** until the human says **yes / apply / go**. They can change the list **now**. **Chat:** tables and short bullets only — no extra paragraphs.

1. `/analyze-ticket` — Turn 1: headline + description + this repo + type + **Repos** table (this repo enough?). Confirm (**stop**). Confluence only if Jira not enough. Turn 2 after yes.  
2. Other remotes leftover? `/cross-repo-ticket` — all involved folders open; same two turns; N PRs  
3. Scope wrong? `/refine-analysis` — correct v1; do not edit `AGENTS.md`  
4. `/generate-code` — only after **Ready: Yes**  
5. `/generate-unit-tests` then `/generate-integration-tests` (only layers this ticket changed)  
6. `/generate-e2e-tests` **only** if `package.json` has playwright / cypress / selenium  
7. `/quality-gate` — live `package.json`; lint / test / build + **dependency advisories** (high/critical, **60s max**); **stop** if fail; fix after yes **or** explicit continue-despite-fail  
8. `/code-review` — ticket files vs base (not lint/test)  
9. `/final-report` — after review; tests, coverage, findings, leftovers  
10. `/push-code` — analyze files first; refuse unasked `.md`/kit; push this feature branch (does **not** merge the PR base; does **not** open a PR)  
11. `/create-pr` — Bitbucket PR from the feature branch (`/quality-gate` passed **or** explicit waive). Does **not** merge. Branch must already be on origin.  
12. Reviewer comments? `/address-review` — paste comments; **analysis first, fix after you approve**; re-run after push to re-verify  

<div class="flow">
  <div class="step"><span class="n">1</span>Analyze</div>
  <div class="arrow">→</div>
  <div class="step warn"><span class="n">2</span>Refine if needed</div>
  <div class="arrow">→</div>
  <div class="step"><span class="n">3</span>Code</div>
  <div class="arrow">→</div>
  <div class="step"><span class="n">4–5</span>Unit + integration</div>
  <div class="arrow">→</div>
  <div class="step"><span class="n">6</span>Gate + review</div>
  <div class="arrow">→</div>
  <div class="step go"><span class="n">7–9</span>Report → push → PR</div>
</div>
<p class="cap">E2e sits after integration <em>only</em> if this repo already has Playwright / Cypress / Selenium. <code>/create-pr</code> opens the PR; it does not merge it. Loop back to Refine until Ready: Yes.</p>

**Always-on (not a command):** root `AGENTS.md`.  
**Lasting repo rule** (leads): `/update-context` — not a re-scaffold.

In class, walk **7A** then the **simple example** table right under it. Live demo can stop after `/analyze-ticket` **Turn 1** unless there is extra time. Homework continues the path on a real Jira.

Full cards (Does / Does not): `docs/slash-commands-playbook.md`.

### 7A. Step-by-step execution plan (single repo)

Do these in order. Skip a test command only with **evidence** (no runner / nothing in that layer).

<div class="flow-v">
  <div class="vstep"><strong>1. Open this repo</strong> as the Cursor workspace root (not all of C:\ICIMS).</div>
  <div class="vstep"><strong>2. /analyze-ticket Turn 1</strong> — headline + description + this repo + type + <strong>Repos</strong> table (this repo enough?). Confirm. Confluence only if Jira not enough. <strong>Stop.</strong></div>
  <div class="vstep"><strong>3. You say yes</strong> — then Turn 2: Scope contract + plan. Reject a plan with no OUT OF SCOPE. Guess = [INFERRED — CONFIRM].</div>
  <div class="vstep"><strong>4. Other remotes?</strong> If LIMITED names other Git repos: add those folders → <code>/cross-repo-ticket</code> (see 7B). Else continue.</div>
  <div class="vstep"><strong>5. Wrong plan?</strong> <code>/refine-analysis</code> with v1 + corrections. Do not edit AGENTS.md for one ticket.</div>
  <div class="vstep"><strong>6. Ready: Yes?</strong> Then <code>/generate-code</code> — AI proposes files, <strong>stops</strong>; you say yes; then it edits.</div>
  <div class="vstep"><strong>7. /generate-unit-tests</strong> if hooks/utils changed. Propose → stop → write after yes.</div>
  <div class="vstep"><strong>8. /generate-integration-tests</strong> if component/provider/ref changed. Propose → stop → write after yes.</div>
  <div class="vstep"><strong>9. /generate-e2e-tests</strong> only if this repo already has Playwright/Cypress/Selenium.</div>
  <div class="vstep"><strong>10. /quality-gate</strong> — lint / test / build + dependency advisories (60s max). Table. If fail: stop. Fix after yes, or continue despite fail only if they say so explicitly.</div>
  <div class="vstep"><strong>11. /code-review</strong> — ticket files vs base. Do not run lint/test here.</div>
  <div class="vstep"><strong>12. /final-report</strong> — measured tests + review findings. No push.</div>
  <div class="vstep"><strong>13. /push-code</strong> — analyze files first; refuse unasked <code>.md</code>/kit. Push this feature branch only. Does <strong>not</strong> merge master. Does not open a PR.</div>
  <div class="vstep"><strong>14. /create-pr</strong> — Bitbucket PR: feature branch → master. Does <strong>not</strong> merge. Branch must already be on origin.</div>
  <div class="vstep"><strong>15. /address-review</strong> — if reviewers comment. Classify first; fix after you approve. Push fixes with <code>/push-code</code>.</div>
</div>
<p class="cap">Lasting repo rule (leads, not a ticket): /update-context. Refresh slash commands with --apply --force --confirm-overwrite. Never --overwrite-agents on job-dc / application-spa / prime.</p>

### Simple example (one ticket in job-dc)

Use this in class. Same Jira as the metrics in §9: **ATS-131433** (keep bulk selection after an individual carousel action). Workspace = `job-dc` only.

| Step | You type | Simple example of what happens |
|------|----------|--------------------------------|
| 1 | Open `C:\ICIMS\job-dc` as the Cursor root | Not `C:\ICIMS`. Commands read **this** `AGENTS.md`. |
| 2 | `/analyze-ticket` then paste `ATS-131433` | Turn 1 restates AC + **Repos** table (`job-dc` enough; host SPA named LIMITED). **Stops.** No code. |
| 3 | `yes` | Turn 2 Scope: **IN** = `deselectByIds` in job-dc. **LIMITED** = host SPA must call the new ref. **OUT** = rewrite the SPA in this PR. |
| 4 | Skip `/cross-repo-ticket` | SPA leftover is LIMITED, not a second open folder in this demo. |
| 5 | Optional `/refine-analysis` | v1 was too wide (list + preview). v2 = carousel + `useSelections` only. |
| 6 | `/generate-code` → after draft, `yes` | Adds `deselectByIds` on carousel/list refs. Ticket files only. |
| 7–8 | `/generate-unit-tests` then `/generate-integration-tests` | Hook tests + component/MSW tests. Does **not** add Playwright (job-dc has none). |
| 9 | Skip e2e | `package.json` has no Playwright — cite that and stop. |
| 10 | `/quality-gate` | Table: lint, test, build, **dependency advisories** (60s). If test is 83/83, that row passes. Audit timeout = skipped, not fail. |
| 11 | `/code-review` | Findings on ticket files vs `master`. No lint rerun. |
| 12 | `/final-report` | Measured **83/83**, named LIMITED leftover. |
| 13 | `/push-code` → `yes` | File table first (`src/` only for this ticket). Then `git fetch` → `pull --ff-only` → `git push -u`. Still on `feat/ATS-131433-…`. **No** kit `.md`. **No** merge of `master`. |
| 14 | `/create-pr` → `yes` | Opens Bitbucket PR **feature branch → master**. Prints the PR URL. **Does not click Merge.** |
| 15 | `/address-review` if comments | Classify each comment → you approve rows → fix → `/push-code` again on the **same** branch. |

<div class="ex">
<b>Say out loud:</b> “Analyze stops. Code waits for yes. Gate is lint/test/build plus a fast CVE check — not Veracode. Push is not a PR. Create-PR is not a merge.”
</div>

### 7B. Step-by-step execution plan (2 or more repos)

Example: 5 remotes that change → **5 PRs**. Same Jira on every title.

1. Add **only** the folders this Jira needs (File → Add Folder to Workspace).  
2. Run **`/cross-repo-ticket`**. Paste Jira. Turn 1 reading → **stop** → Turn 2 plans after yes. Confluence only if linked or Jira not enough.  
3. Get **one plan per repo** + numbered merge order (libraries first, SPAs last).  
4. For **each** changing repo: Ready: Yes → `/generate-code` **in that repo** → tests → `/quality-gate` → `/code-review` → `/final-report` → `/push-code` → `/create-pr`.  
5. Link all PR URLs on the Jira. Consumer PRs: **Depends on** producer PRs. Merge producers first.

If a required folder is missing, **stop**. Do not invent that service. Do not add every ATS repo “just in case.”

<div class="ex">
<b>Example:</b> Same Jira needs <code>job-dc</code> (new ref) and the host SPA (call the ref). Open both folders. <code>/cross-repo-ticket</code> → two plans → two PRs. Merge job-dc first. SPA PR body: <b>Depends on</b> the job-dc PR. Never one Bitbucket PR for both remotes.
</div>

### 7C. Each command — what to do / what not to do

| Command | Parameters (what you paste) | Do | Don’t |
|---------|-----------------------------|----|--------|
| `/analyze-ticket` | Jira key + AC | Turn 1 **stop**; **Repos** table; no link → search from Jira text; ask URL / paste / PDF only if that fails | Write code; plan in Turn 1; invent a remote; crawl a space; invent PRD/SDR |
| `/cross-repo-ticket` | Same Jira. **Every involved folder open** | Turn 1 **stop**; producers first; N PRs | One PR for two remotes; add all of `C:\ICIMS` |
| `/refine-analysis` | v1 analysis + bullet corrections | User corrections win; conflict table if chat ≠ code | Re-run full analyze unless Jira changed; edit `AGENTS.md` |
| `/update-context` | Lasting convention (leads) | Update `AGENTS.md` first, then Copilot mirrors | Encode a Jira id; use this for one-ticket scope |
| `/generate-code` | Approved plan (**Ready: Yes**) | Propose files, **stop**, then smallest IN SCOPE change | Edit before approval; LIMITED leftovers |
| `/generate-unit-tests` | Changed hooks / utils | Propose tests, **stop**, then write after yes | Full UI trees; patch `src/` to go green |
| `/generate-integration-tests` | Changed component / provider / ref | Propose tests, **stop**, then write after yes | Mix with the unit command |
| `/generate-e2e-tests` | User flow **and** existing runner | Propose specs, **stop**, then write after yes | Add Playwright “because every app needs e2e” |
| `/quality-gate` | Live `package.json` | Re-read scripts; lint/test/build + dependency advisories (high/critical, **60s max**); table; **stop** if fail; timeout on audit = skipped | Invent Prettier/`sonar-scanner`/Veracode; mix with `/code-review`; stall on audit; fix or continue in Turn 1 |
| `/code-review` | Diff vs default branch | `file:line` findings vs `AGENTS.md`; gate passed **or** explicit waive | Run lint/test here; treat this command as a waive; patch files in the same turn |
| `/final-report` | This run’s tests + review | Measured pass/fail; named leftovers | Invent tokens or “90% accuracy” |
| `/push-code` | Feature branch (not `master`) | File table + draft, **stop**, fetch + `pull --ff-only` + push after yes | Merge `master`; `--force`; open a PR here; unasked `.md` / kit |
| `/create-pr` | Feature branch already on origin | Draft, **stop**, gate passed **or** explicit waive, create Bitbucket PR after yes | Merge the PR or `master`; mix kit files; `gh pr create`; skip `/push-code` |
| `/address-review` | PR URL + pasted comments | Classify valid/invalid; **stop**; fix after yes | Implement every comment; apply a bad suggestion; auto-push |

**Benefits of this path:** same sequence for every developer; scope visible before code; QA gets measured tests; leftovers labelled instead of faked.

**Pros:** fewer invented tools/files; Cursor/Claude/Copilot share commands; `--apply` does not overwrite rich `AGENTS.md`.  
**Cons:** hallucination not gone; tokens not measured; other repo must be **open**; N remotes → N PRs; `--overwrite-agents` can wipe context.

---

## 8. Testing strategy (what to teach)

The kit does **not** invent a new test stack. It uses **this repo’s** runner from `package.json`. Do not mix layers in one command.

| Layer | Means | Command | When |
|-------|--------|---------|------|
| **Unit** | Hook, util, one function — no full UI tree | `/generate-unit-tests` | Logic changed (e.g. `useSelections`) |
| **Integration** | Component + provider + MSW (wired together) | `/generate-integration-tests` | UI/provider/public ref changed |
| **E2e** | Browser user flow (Playwright / Cypress / Selenium) | `/generate-e2e-tests` | **Only if this repo already has that runner** |
| **N/A** | Layer does not exist here | Do not run that command | Cite `package.json` / folders; then stop |

<div class="flow">
  <div class="step"><span class="n">CHANGED LOGIC</span>Unit</div>
  <div class="arrow">→</div>
  <div class="step"><span class="n">CHANGED UI / REF</span>Integration + MSW</div>
  <div class="arrow">→</div>
  <div class="step go"><span class="n">ONLY IF RUNNER EXISTS</span>E2e</div>
  <div class="arrow">→</div>
  <div class="step warn"><span class="n">ALWAYS</span>Keep failing tests — do not patch src/</div>
</div>
<p class="cap">Dev writes tests for this ticket. QA checks the report + leftover. Manual QA is still required.</p>

**Rules to say out loud**

1. Test **only what this ticket changed** — not the whole library.  
2. Same runner for unit and integration (usually Vitest). Different **scope**, not a different tool.  
3. **DC libraries** (job-dc): typically unit + integration. **No e2e** unless the repo already has it.  
4. **SPAs:** e2e only if Playwright/Cypress/Selenium is already in `package.json`. Do not add Playwright “because every app needs e2e.”  
5. New test fails against existing `src/` → **keep the failure** in the report. Do **not** patch production to go green. Developers own the product fix.  
6. Before PR: `/quality-gate` from live `package.json` (lint / test / build + **dependency advisories**, 60s max — do not invent Prettier, `sonar-scanner`, or Veracode). Then `/code-review`, then `/final-report`, then `/push-code`, then `/create-pr` (does **not** merge). Test-scope evidence (path or N/A + evidence). Sonar / Veracode = CI after push if this repo has them.

**Coverage:** report **measured** numbers from the run (example: `useSelections.ts` statements 100%). Do not invent a company-wide coverage %. Gate in job-dc-style libs is typically **>85% statements** on the files this ticket touched — confirm in that repo’s `AGENTS.md`.

**In class:** 3 minutes with this table is enough. Point to `docs/testing.md` + `docs/testing/validation-gate.md` inside a scaffolded repo for the full checklist.

---

## 9. Proof + metrics for managers (ATS-131433)

**Jira:** Bulk select → open carousel profile → action one → **keep others selected**; drop only the actioned id.

| Step | What happened |
|------|----------------|
| `/analyze-ticket` v1 | Too wide (list + preview). Marked `[INFERRED — CONFIRM]` |
| `/refine-analysis` v2 | Carousel + `useSelections` + host must call a new ref |
| `/generate-code` | `deselectByIds` → carousel/list refs |
| Tests (measured) | **83 passed / 0 failed** (10 unit + 73 integration) |
| Honest leftover | Host SPA still must call the ref on **success only** (LIMITED) |

<div class="metrics">
  <div class="metric">
    <div class="n">83 / 83</div>
    <div class="l">Vitest passed (10 unit + 73 integration). Measured on this run — not “AI is 90% forever.”</div>
  </div>
  <div class="metric">
    <div class="n">v1 → v2</div>
    <div class="l">Plan was too wide; refine corrected surface. That is planning quality you can show.</div>
  </div>
  <div class="metric">
    <div class="n">LIMITED</div>
    <div class="l">Host SPA leftover named. Kit stopped a fake “whole ATS” PR.</div>
  </div>
  <div class="metric no">
    <div class="n">Do not show</div>
    <div class="l">Tokens, days saved, company-wide accuracy %. Not measured.</div>
  </div>
</div>
<p class="cap">Managers: these four cards are the demo metrics. Screenshot Cursor usage later if leadership wants tokens.</p>

**How context helped:** job-dc is a library. The kit stopped “fix the whole ATS in one PR” and named the SPA leftover instead of faking SPA code.

Evidence file: `job-dc/docs/reports/ATS-131433-final-report-2026-08-14.pdf`.

---

## 10. Many repos (what to tell the class)

Context is **per repo**. Scaffold **each** DC/SPA. Do not create one `AGENTS.md` at `C:\ICIMS`.

<div class="flow">
  <div class="step"><span class="n">DEFAULT</span>Open repo A only</div>
  <div class="arrow">→</div>
  <div class="step"><span class="n">NEED B?</span>Finish A, then open B</div>
  <div class="arrow">→</div>
  <div class="step go"><span class="n">SAME JIRA</span>Two Bitbucket PRs</div>
</div>
<p class="cap">Naming job-dc in chat does not load it. Both folders must be in the Cursor explorer to compare files.</p>

| Situation | What to do |
|-----------|------------|
| Daily ticket in one library | Open **that** repo only. Run commands there |
| Feature needs more than one repo | Add **every involved** folder, `/cross-repo-ticket`. Same Jira, **one PR per remote**, libraries first |
| Want to compare APIs | Both folders must be **in the Cursor workspace**. Naming `job-dc` in chat is not enough if that folder is not open |
| Parent “router” | Use `/cross-repo-ticket`, not a parent `AGENTS.md` under `C:\ICIMS` |

**Bitbucket:** one remote = one PR. Two Git repos cannot share a single PR. Link both PRs on the Jira ticket and agree merge order (library first, then consumer).

---

## 11. Command rules (every tool)

1. Read **this** repo first (`package.json`, folders, `AGENTS.md`).  
2. Do **not invent** files, tools, tests, or other repos.  
3. Do not say N/A until you searched and can cite a path.  
4. If nothing is found: say what you checked, then **ask**.  
5. Test commands do **not** rewrite production to go green.  
6. **Preview → stop → yes.** Will apply vs will ignore. User may change the list **now**.  
7. **`/push-code`** pushes this feature branch (no merge of `master`). **`/create-pr`** opens the Bitbucket PR (does not merge).  
8. **`/quality-gate`** includes a fast dependency-advisory check (60s max). It is not Veracode.  
9. **Not enough info → ask and stop.** Do not invent AC, Confluence, or files. No redundant code.  
10. **Context.** Re-read `AGENTS.md` every command. Ask before `/update-context`; after yes, follow the new context.  
11. **Cross-repo / Confluence.** Linked page or search only if Jira is not enough. If they contradict, stop and ask. Generate-code only in the owning repo.

Reports: actual results only. Omit tokens if the tool did not show a count.

---

## 12. Q&A for the trainer

| They ask | Say this |
|----------|----------|
| Tokens / hallucination gone? | **No.** Fewer wrong-repo answers. Review + tests still required. Tokens not counted. |
| Accuracy? | ATS-131433: **83 / 83** tests on *that* run — not “AI is 90% forever.” |
| One context for all of `C:\ICIMS`? | **No.** One context per repo. |
| Feature spans two or more repos? | Add all involved folders. `/cross-repo-ticket`. Same Jira, one PR per remote, producers first. |
| Always generate e2e? | **No.** Only if this repo already has Playwright/Cypress/Selenium. job-dc-style DCs: unit + integration. |
| `/create-pr` merges to master? | **No.** It **opens** the Bitbucket PR. Someone still reviews and clicks Merge. |
| `/push-code` vs `/create-pr`? | Push = branch on origin. Create-PR = open the PR. If the branch is not on origin, create-pr **stops** and tells you `/push-code` first. |
| Security / Veracode in the gate? | Gate runs a **fast lockfile CVE check** (high/critical, 60s). Not Veracode. Org SAST stays CI. Timeout = skipped, not fail. |
| One PR for two Git repos? | **Not possible.** Link both PRs on the Jira. |
| Time saved? | Not measured. Show the path, not days saved. |

---

## 13. Homework (after class)

1. Dry-run scaffold on **their** repo. First time: `--apply`. Refresh commands: `--apply --force --confirm-overwrite` (never `--overwrite-agents` on a rich `AGENTS.md`).  
2. Run `/analyze-ticket` on one real Jira — **stop after Turn 1**, send the reading to a lead; after yes, Turn 2 Scope + test-scope; send that too. Use the §7 simple-example table as the checklist.  
3. Do not mix context files into a product ticket PR.  
4. On a throwaway branch only: try `/quality-gate` and confirm the table has lint / test / build / dependency advisories — do not invent Veracode.

---

## Trainer kit

| File | Use |
|------|-----|
| This PDF | Class handout |
| `docs/ai-workflow-phases.pdf` | Setup + daily workflow |
| `docs/slash-commands-playbook.pdf` | Each command: input, steps, do / don’t |
| `docs/team-demo-briefing.md` | Speaker notes |
| `job-dc/docs/reports/ATS-131433-final-report-2026-08-14.pdf` | Live proof |
| `context-kit/checklist-new-repo.md` | After they apply |

**Close:** Setup once per repo. Daily: analyze → (cross-repo if needed) → refine → code → tests → **quality-gate** → review → report → **push-code** → **create-pr** (does not merge). Dev builds; QA checks the report and leftovers. Metrics for managers: **83/83 tests**, v1→v2 scope, named LIMITED leftover — not tokens or fake %.

---

## Quick reference (board)

```
SETUP (once per repo)
  Dry-run  → node scaffold-ai-context.mjs --repo <path>
  First    → same + --apply
  Refresh  → same + --apply --force --confirm-overwrite  (keeps AGENTS.md)
  Never    → --overwrite-agents on job-dc / application-spa / prime
  Then     → fill [CONFIRM], checklist, lead commit

TICKET
  /analyze-ticket  → T1 reading (stop) → T2 Scope: IN / OUT / LIMITED / IRRELEVANT
  Other repo       → /cross-repo-ticket (all involved folders open; N PRs)
  Wrong scope      → /refine-analysis
  Code             → /generate-code
  Tests            → unit (hooks) then integration (component+MSW)
                   → e2e only if this repo already has a runner
  Quality gate     → /quality-gate  (lint/test/build + advisories 60s; stop if fail)
  Review           → /code-review
  Report           → /final-report
  Push             → /push-code
  PR               → /create-pr   (one Git repo = one PR; does not merge)
  Reviewer comments→ /address-review  (analyze first; re-run after push)
```
