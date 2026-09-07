---
body_class: doc
pdf_options:
  format: A4
  printBackground: true
  displayHeaderFooter: true
  headerTemplate: '<div></div>'
  footerTemplate: '<div style="font-size:8pt;color:#5b6b7a;width:100%;padding:0 14mm;font-family:Segoe UI,Calibri,sans-serif;"><span>AI Context Kit · workflow and setup</span><span style="float:right;">Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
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
</style>

<div class="cover">
<h1>AI Context Kit — workflow, setup, and team reference</h1>
<p>How to add context files to any frontend repo · daily slash commands · what the script does and does not do</p>
</div>

This document is for developers and leads. Kit location: `C:\ICIMS\ai-context-kit` (clone once; run against other repos). Companion guide: `ai-assisted-development-guide.md`.

---

## 1. What this kit is (and is not)

**It is:** repo-local rules (`AGENTS.md`) plus the **same slash commands** for Cursor, Claude, and Copilot, so AI follows *this* repo instead of generic ChatGPT.

**It is not:** a magic generator that sees every ATS repo, a token dashboard, or a replacement for code review.

**Bigger advantage:** fewer invented files and tools (example: no Playwright in a library that has none), a shared ticket path, leftovers called out instead of faked.

---

## 2. Why the scaffold script exists

Without a script, every repo would be hand-copied. The script **detects the stack** and **writes the thin context pack** (commands + `AGENTS.md` templates).

| Benefit | Detail |
|---------|--------|
| Any frontend repo | DC library, SPA, or generic frontend — pack chosen from `package.json` / folders |
| Same commands everywhere | Cursor `.cursor/commands/`, Claude `.claude/commands/`, Copilot `.github/prompts/` |
| Skip existing | `--apply` does **not** overwrite files that already exist. Refresh: `--apply --force --confirm-overwrite` (still keeps `AGENTS.md`) |
| No bulk skills dump | Skills are optional 0–3; script only *suggests* them |
| Human still owns truth | Fill `[CONFIRM]`; review `AGENTS.md`; do not treat scaffold as done |

**Output in the target repo:** context files + `.scaffold-ai-context/profile.json` and `report.md`.

---

## 3. How to set up context files on a repo

### 3.1 Prerequisites

- Node.js on PATH  
- Kit cloned (example: `C:\ICIMS\ai-context-kit`)  
- Target repo path (example: `C:\ICIMS\my-spa`)  
- Decide repo type: **DC library** vs **SPA**  
- Pick a **similar reference repo** in your org (do not hardcode another product’s name into `AGENTS.md`)

### 3.2 Run the script (PowerShell)

```powershell
cd C:\ICIMS\ai-context-kit\context-kit\scaffold

# 1. Dry-run — profile + file plan only (no writes)
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo

# 2. First time — write missing files only (skips anything that already exists)
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply

# 3. Refresh commands / docs from the kit (keeps AGENTS.md)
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

<div class="callout warn">
<strong>Do not use --overwrite-agents on job-dc, application-spa, or prime-activation-spa</strong>
<code>--force</code> alone does nothing. You must pass <code>--confirm-overwrite</code>. That refreshes commands and <strong>keeps</strong> <code>AGENTS.md</code>. <code>--overwrite-agents</code> replaces <code>AGENTS.md</code> — only on an empty or throwaway repo.
</div>

### 3.3 What the script detects

| Signal | Source |
|--------|--------|
| DC vs SPA vs frontend | Storybook, TanStack Router, folders |
| Unit runner | vitest, jest, mocha in `package.json` |
| E2e tool | playwright, cypress, selenium — or none |
| React / Vite versions | `package.json` |
| Bitbucket project/repo | `git remote` |
| Default branch | `origin/HEAD` |

Packs: `dc-vitest`, `spa-vitest-playwright`, `spa-vitest-cypress`, `spa-vitest-selenium`, `spa-vitest-only`, `static-make-docker`, `generic-frontend`.

### 3.4 After apply (required)

1. Open the **target repo** as workspace root in Cursor.  
2. Fill every **`[CONFIRM]`** in `AGENTS.md` (and related docs).  
3. Optional: add a similar repo to the workspace and run the bootstrap prompt (`context-kit/prompts/bootstrap-new-dc-repo.md` or `bootstrap-new-spa-repo.md`) to enrich from a reference.  
4. Walk `context-kit/checklist-new-repo.md`.  
5. Commit **context files only** when a lead approves — not mixed with a product ticket.

### 3.5 Existing repo that already has AI files

| Goal | Command |
|------|---------|
| Add only files that are missing | `--apply` (no `--force`) |
| Refresh slash commands + `docs/command-rules.md` from the kit | `--apply --force --confirm-overwrite` |
| Change lasting product rules in `AGENTS.md` | **`/update-context`** — not a re-scaffold |
| Replace `AGENTS.md` with the thin template | `--overwrite-agents` — **do not** use on job-dc / application-spa / prime |

`--apply` alone will **not** update `/push-code` if that file already exists.

---

## 4. What gets created (commands)

Every slash command is written for **all three tools**:

| Tool | Path |
|------|------|
| Cursor | `.cursor/commands/<name>.md` |
| Claude | `.claude/commands/<name>.md` |
| Copilot | `.github/prompts/` + `.github/copilot-instructions.md` |

| Command | Purpose |
|---------|---------|
| `/analyze-ticket` | Two turns: Jira type + this repo first + **Repos** table (`this repo enough` or named remotes); Confluence only if linked or Jira not enough; then Scope + plan after yes (**no code**) |
| `/cross-repo-ticket` | Same two turns. One Jira, **2+ open repos** → one plan per repo, N PRs (producers first). Stop if any required folder is missing |
| `/refine-analysis` | Correct v1 after PM/dev feedback (chat; no `AGENTS.md`) |
| `/update-context` | Lasting repo convention → `AGENTS.md` + mirrors (leads) |
| `/generate-code` | Implement after **Ready: Yes** |
| `/generate-unit-tests` | Hooks / utils only |
| `/generate-integration-tests` | Component + provider + MSW |
| `/generate-e2e-tests` | Only if this repo already has an e2e runner |
| `/quality-gate` | Live `package.json` scripts + fast dependency advisories (60s max); report; **stop** if fail; fix after yes **or** explicit continue-despite-fail |
| `/code-review` | Ticket files vs base (not lint/test) |
| `/final-report` | Delivery report **after** code review (tests, coverage, findings) |
| `/push-code` | Analyze files, then push this feature branch to origin (no unasked `.md`/kit; no merge of `master`) |
| `/create-pr` | Open Bitbucket PR: feature branch → `master` (does **not** merge) |
| `/address-review` | Reviewer comments → classify, **stop for approval**, then fix this repo, optional push. Re-run after push to re-verify |

**Always-on (not a command):** root `AGENTS.md`, `CLAUDE.md` → `@AGENTS.md`, folder `src/**/AGENTS.md`, Copilot `instructions`.

**One next step:** a command that finished ends with `Next: /<command>` + why. It never runs it. Stopped, failed, or Ready: No → it says what it needs instead.

**Skills (optional):** 0–3 (e.g. verify-ui, tanstack-query, i18n). Not installed by the script. Commands + `AGENTS.md` are enough to start.

Full per-command **input / steps / do / don’t:** `docs/slash-commands-playbook.md` (and its PDF). Summary below.

---

## 5. Command rules (every tool, every command)

Source of truth in each repo: `docs/command-rules.md`. Summary:

1. Read **this** repo first (`package.json`, folders, `AGENTS.md`).  
2. Do **not invent** files, tools, tests, or other repos.  
3. Do not say N/A until you searched and can cite a path.  
4. Do not recommend extra slash commands unless they apply here **and** this ticket.  
5. If nothing is found: say what you checked, then **ask**.  
6. Test commands **do not** rewrite production to go green.  
7. **Preview → stop → yes → then apply.** Print will-apply vs will-ignore, **stop**, wait for **yes / apply / go**. Slash command ≠ permission to change files. User may change the list **now**. `/analyze-ticket` Turn 1 also **stops** before the plan.  
8. **Git / scaffold.** Do not commit, push, or `--overwrite-agents` unless asked. `/push-code` analyzes files then pushes this feature branch (no unasked `.md`/kit; no merge of the PR base). `/create-pr` opens the Bitbucket PR (does not merge). `--force` needs `--confirm-overwrite`.  
9. **Not enough information → stop and ask.** Do not invent AC, Confluence, or files. Mark guesses `[INFERRED — CONFIRM]`. Do not mark Ready: Yes.  
10. **Smallest acceptable change.** IN SCOPE in this repo only. No redundant files, duplicate helpers, or drive-by refactors.  
11. **Context is the source of truth.** Re-read `AGENTS.md` at the start of every command. Ask permission before `/update-context`. After yes, later work **must** follow the new `AGENTS.md`.  
12. **Cross-repo and Confluence.** Linked page, or search only if Jira is not enough. If they contradict, stop and ask. `/cross-repo-ticket` is plans only; `/generate-code` runs in the **owning** repo.
13. **Crisp chat.** Tables and bullets. Exact plan / result only. No extra paragraphs.

**Reports:** actual results only. Omit tokens if the tool did not show a count. Save `docs/reports/<TICKET>-<command>-YYYY-MM-DD.md`.

---

## 6. Daily workflow (after setup)

Context files apply in **every** phase. You **invoke** commands.

| Phase | Typical input | Start with | Ready for code when |
|-------|---------------|------------|---------------------|
| **A — Sustenance** | Prod bug, hotfix | Short `/analyze-ticket` or `/refine-analysis` | Smallest safe change; repro confirmed |
| **B — Enhancement** | Jira in an existing module | Full `/analyze-ticket` | Scope contract; P0 answered; **Ready: Yes** |
| **C — New / PRD** | PRD, unclear design | `/analyze-ticket` + human design sign-off | P0 + sign-off |
| **D — Context only** | New convention | `/update-context` | Lead approved |

**Ticket path (numbered — use this if diagrams do not print):**

1. `/analyze-ticket` (Turn 1 reading → **stop** → Turn 2 plan after yes)  
2. Other remotes leftover? `/cross-repo-ticket` (all involved folders open; same two turns)  
3. Scope wrong? `/refine-analysis`  
4. `/generate-code` (only after **Ready: Yes**)  
5. `/generate-unit-tests` then `/generate-integration-tests` (only layers this ticket changed)  
6. `/generate-e2e-tests` **only** if `package.json` has playwright/cypress/selenium  
7. `/quality-gate` (live `package.json`; report; fix after yes if fail)  
8. `/code-review`  
9. `/final-report` (includes review findings)  
10. `/push-code`  
11. `/create-pr`  
12. Reviewer comments? `/address-review` (analyze first; fix only after you approve; re-run after push to re-verify)

### 6.1 Execution plan — single repo (do in this order)

1. Open **this** repo as workspace root (not all of `C:\ICIMS`).  
2. Run **`/analyze-ticket`**. Paste Jira key. Read headline + description. Search this repo. Name type. Fill the **Repos** table (`this repo enough` or named remotes + evidence). Confluence only if Jira is not enough. If still blocked: **ask**. **Turn 1 stop and confirm.** After **yes**, Turn 2 plan. **No code.**  
3. Read the **Scope contract** (Turn 2). Reject a plan with no OUT OF SCOPE. Guess = `[INFERRED — CONFIRM]`.  
4. If LIMITED names **other Git remotes**: add those folders and go to §6.2. Else continue.  
5. Scope wrong? **`/refine-analysis`** with v1 + corrections. Do not edit `AGENTS.md` for one ticket.  
6. **Ready: Yes?** Then **`/generate-code`**. If Ready: No, stop.  
7. **`/generate-unit-tests`** if hooks/utils changed.  
8. **`/generate-integration-tests`** if component/provider/ref changed.  
9. **`/generate-e2e-tests`** only if this repo already has that runner.  
10. **`/quality-gate`** then **`/code-review`** then **`/final-report`** then **`/push-code`** then **`/create-pr`**. One remote = one Bitbucket PR. Gate: re-read `package.json`; **stop** if fail; **fix** after yes, or **continue despite fail** only if they say so explicitly. Do not invent Prettier or `sonar-scanner`. `/create-pr` does **not** merge.  
11. Reviewer comments? **`/address-review`**. First response is **analysis only**. After you approve, it fixes. After you push, run it again (or `/code-review`) to re-verify.

Lasting convention (leads, not a ticket): **`/update-context`**.

### 6.2 Execution plan — two or more repos

1. Add **only** the folders this Jira needs.  
2. **`/cross-repo-ticket`** + Jira. Turn 1 reading → **stop** → Turn 2 plans after yes. Confluence only if linked or Jira not enough.  
3. Get one plan per repo + numbered merge order (libraries first, SPAs last).  
4. For **each** changing repo: Ready: Yes → generate-code **in that repo** → tests → `/quality-gate` → review → report → `/push-code` → `/create-pr`.  
5. Link all PR URLs on the Jira. Consumers: **Depends on** producer PRs. Merge producers first.

If a required folder is missing, **stop**. Do not invent that service. N remotes that change → **N PRs**.

### 6.3 Each command — input, benefit, do / don’t

| Command | Input | Benefit | Do | Don’t |
|---------|-------|---------|----|--------|
| `/analyze-ticket` | Jira key | Reading before plan | Turn 1 **stop**; Confluence only if linked or Jira not enough | Search wiki on every bug; crawl a space; plan in Turn 1 |
| `/cross-repo-ticket` | Jira + 2+ open folders | One plan per remote | Turn 1 **stop**; producers first | One PR for two remotes; add all ATS repos |
| `/refine-analysis` | v1 + corrections | Fix the plan, not AGENTS | User corrections win | Re-analyze unless Jira changed |
| `/update-context` | Lasting rule (leads) | Future tickets follow the repo | `AGENTS.md` first | Encode a Jira id |
| `/generate-code` | Ready: Yes plan | Implement IN SCOPE only | Propose files, **stop**, then edit after yes | Before approval; LIMITED leftovers |
| `/generate-unit-tests` | Changed hooks/utils | Honest unit coverage | Propose tests, **stop**, then write after yes | Patch `src/` to go green; e2e |
| `/generate-integration-tests` | Changed UI/provider | Wired behaviour + MSW | Propose tests, **stop**, then write after yes | Mix with unit command |
| `/generate-e2e-tests` | Flow **and** existing runner | Browser proof if tool exists | Propose specs, **stop**, then write after yes | Add Playwright on a DC with none |
| `/quality-gate` | Live `package.json` | Honest lint/test/build | Re-read scripts; **stop** if fail; fix after yes **or** explicit continue-despite-fail | Invent Prettier/`sonar-scanner`; mix with `/code-review`; fix or continue in Turn 1 |
| `/code-review` | Diff vs base | Findings before the report | `file:line` comments; gate passed **or** explicit waive | Run lint/test here; treat this command as a waive; patch files in the same turn |
| `/final-report` | Measured test output | QA evidence | 83/83 if you ran it | Invent tokens / % |
| `/push-code` | Feature branch (not `master`) | Branch on origin | File table + draft, **stop**, fetch + `pull --ff-only` + push after yes | Merge `master`; `--force`; push from `master`; unasked `.md` / kit |
| `/create-pr` | Feature branch already on origin | One Bitbucket PR | Draft, **stop**, gate passed **or** explicit waive, create PR after yes (no merge) | Merge `master` or the PR; mix kit files; `gh`; create while on `master` |
| `/address-review` | PR URL + pasted comments | Correct only valid comments | Classify; **stop**; fix after yes | Implement every comment; apply a bad suggestion; auto-push |

```mermaid
flowchart TD
  Jira[Jira / bug / PRD] --> Analyze1["/analyze-ticket T1: reading"]
  Analyze1 --> ReadingOK{Reading accepted?}
  ReadingOK -->|No / corrections| Analyze1
  ReadingOK -->|Yes| Analyze2["T2: Scope + plan"]
  Analyze2 --> Multi{Other remotes?}
  Multi -->|Yes| Cross["/cross-repo-ticket"]
  Multi -->|No| Scope
  Cross --> Scope
  Scope{Scope contract OK?}
  Scope -->|No| Refine["/refine-analysis + corrections"]
  Refine --> Scope
  Scope -->|Yes| Code["/generate-code"]
  Code --> Unit["/generate-unit-tests"]
  Unit --> Integ["/generate-integration-tests"]
  Integ --> Gate["/quality-gate"]
  Gate --> Review["/code-review"]
  Review --> Report["/final-report"]
  Report --> Push["/push-code"]
  Push --> PR["/create-pr"]
  PR --> Comments{Reviewer comments?}
  Comments -->|Yes| Address["/address-review"]
  Address --> Comments
  Comments -->|No / done| Done[Merged]
```

---

## 7. Scope contract (required in analyze Turn 2 / refine)

| Label | Meaning |
|-------|---------|
| **IN SCOPE** | Implement in this ticket, this repo |
| **OUT OF SCOPE** | Do not touch |
| **LIMITED** | Partial, host SPA, or follow-up |
| **IRRELEVANT** | Mentioned; no work |

Reject plans that omit **OUT OF SCOPE**.

Guesses: **`[INFERRED — CONFIRM]`**. Cross-repo work the AI cannot see → LIMITED leftover + ask; do not invent the other service.

---

## 8. Corrections vs lasting rules

| Do | Don't |
|----|--------|
| `/refine-analysis` with v1 + corrections | Re-run full analyze unless the Jira changed |
| User product/scope corrections are authoritative | Auto-edit `AGENTS.md` for one ticket |
| Conflicts table if chat contradicts code | Silent wrong plan |
| `/update-context` for lasting API/convention | Put Jira IDs in `AGENTS.md` |

Conflict shape before code:

```markdown
## Conflict
- **Your note:** …
- **Codebase:** `path/file.ts` shows …
- **Recommendation:** … — confirm before `/generate-code`
```

---

## 9. Multiple ATS repos (monolith vs services)

Context is **per repo**. Scaffold **each** DC/SPA.

- Working in job-dc → job-dc `AGENTS.md` only.  
- Cross-repo ticket → add **every involved** folder and run **`/cross-repo-ticket`**. Same Jira, **one PR per remote**; producers merge first.  
- The kit does **not** auto-load every ATS repo. Naming a repo in chat is not enough if that folder is not open.

---

## 10. PDF for sharing

From a machine with Node:

```powershell
cd C:\ICIMS\ai-context-kit\context-kit\docs
npx --yes md-to-pdf ai-workflow-phases.md
npx --yes md-to-pdf slash-commands-playbook.md
npx --yes md-to-pdf classroom-training-plan.md
npx --yes md-to-pdf Cursor_MCP_Jira_Confluence_Setup.md
```

Mermaid in that PDF may not render; the numbered ticket path in §6 is the source of truth.

Proof example (measured, not invented): `job-dc/docs/reports/ATS-131433-final-report-2026-08-14.pdf`.

---

## Quick reference

```
SETUP (once per repo)
  Dry-run     → node scaffold-ai-context.mjs --repo <path>
  First time  → same + --apply
  Refresh     → same + --apply --force --confirm-overwrite  (keeps AGENTS.md)
  Never       → --overwrite-agents on job-dc / application-spa / prime
  Then        → fill [CONFIRM], checklist-new-repo.md, lead commit

TICKET
  New ticket           → /analyze-ticket (T1 reading → stop → T2 plan)
  Other repo leftover  → /cross-repo-ticket (all involved folders open)
  Scope corrected      → /refine-analysis
  Repo rule changed    → /update-context (leads)
  Code                 → /generate-code
  Tests                → unit then integration (e2e only if runner exists)
  Quality gate         → /quality-gate (stop if fail; fix after yes or explicit waive)
  Review               → /code-review
  Report               → /final-report
  Push                 → /push-code
  PR                   → /create-pr
  Reviewer comments    → /address-review  (analyze first; re-run after push)
```

See also: `docs/slash-commands-playbook.md` · `docs/classroom-training-plan.md` · `context-kit/README.md` · `scaffold/README.md` · `checklist-new-repo.md` · `docs/team-demo-briefing.md`
