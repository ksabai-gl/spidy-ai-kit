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
| Skip existing | `--apply` does **not** overwrite files that already exist |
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

# Dry-run — profile + file plan only (no writes)
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo

# Apply — write files; skips anything that already exists
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply
```

Windows wrapper (same thing):

```powershell
.\scaffold-ai-context.ps1 -RepoPath C:\ICIMS\my-repo
.\scaffold-ai-context.ps1 -RepoPath C:\ICIMS\my-repo -Apply
```

<div class="callout warn">
<strong>Do not use --force on job-dc or prime-activation-spa</strong>
<code>--apply --force</code> overwrites existing files, including a rich <code>AGENTS.md</code>. Use <code>--force</code> only when you intend to replace scaffold files on an empty or throwaway repo.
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

Packs: `dc-vitest`, `spa-vitest-playwright`, `spa-vitest-cypress`, `spa-vitest-selenium`, `spa-vitest-only`, `generic-frontend`.

### 3.4 After apply (required)

1. Open the **target repo** as workspace root in Cursor.  
2. Fill every **`[CONFIRM]`** in `AGENTS.md` (and related docs).  
3. Optional: add a similar repo to the workspace and run the bootstrap prompt (`context-kit/prompts/bootstrap-new-dc-repo.md` or `bootstrap-new-spa-repo.md`) to enrich from a reference.  
4. Walk `context-kit/checklist-new-repo.md`.  
5. Commit **context files only** when a lead approves — not mixed with a product ticket.

### 3.5 Existing repo that already has AI files

Use `--apply` **without** `--force` (adds missing files only). Lasting rule changes later: **`/update-context`**, not a re-scaffold.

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
| `/analyze-ticket` | Jira → spec + Scope contract + plan (**no code**) |
| `/refine-analysis` | Correct v1 after PM/dev feedback (chat; no `AGENTS.md`) |
| `/update-context` | Lasting repo convention → `AGENTS.md` + mirrors (leads) |
| `/generate-code` | Implement after **Ready: Yes** |
| `/generate-unit-tests` | Hooks / utils only |
| `/generate-integration-tests` | Component + provider + MSW |
| `/generate-e2e-tests` | Only if this repo already has an e2e runner |
| `/code-review` | Ticket files vs base |
| `/final-report` | Delivery report **after** code review (tests, coverage, findings) |
| `/create-pr` | PR (Bitbucket in job-dc: into `master`; ticket-only branch if mixed) |

**Always-on (not a command):** root `AGENTS.md`, `CLAUDE.md` → `@AGENTS.md`, folder `src/**/AGENTS.md`, Copilot `instructions`.

**Skills (optional):** 0–3 (e.g. verify-ui, tanstack-query, i18n). Not installed by the script. Commands + `AGENTS.md` are enough to start.

---

## 5. Command rules (every tool, every command)

1. Read **this** repo first (`package.json`, folders, `AGENTS.md`).  
2. Do **not invent** files, tools, tests, or other repos.  
3. Do not say N/A until you searched and can cite a path.  
4. Do not recommend extra slash commands unless they apply here **and** this ticket.  
5. If nothing is found: say what you checked, then **ask**.  
6. Test commands **do not** rewrite production to go green.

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

1. `/analyze-ticket`  
2. Scope wrong? `/refine-analysis`  
3. `/generate-code`  
4. `/generate-unit-tests` then `/generate-integration-tests` (only layers this ticket changed)  
5. `/generate-e2e-tests` **only** if `package.json` has playwright/cypress/selenium  
6. `/code-review`  
7. `/final-report` (includes review findings)  
8. `/create-pr`

```mermaid
flowchart TD
  Jira[Jira / bug / PRD] --> Analyze["/analyze-ticket"]
  Analyze --> Scope{Scope contract OK?}
  Scope -->|No| Refine["/refine-analysis + corrections"]
  Refine --> Scope
  Scope -->|Yes| Code["/generate-code"]
  Code --> Unit["/generate-unit-tests"]
  Unit --> Integ["/generate-integration-tests"]
  Integ --> Review["/code-review"]
  Review --> Report["/final-report"]
  Report --> PR["/create-pr"]
```

---

## 7. Scope contract (required in analyze / refine)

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
- Cross-repo ticket → open the other repo (or add it to the workspace) and analyze **there**. Two PRs if two codebases change.  
- The kit does **not** auto-load every ATS repo. That is intentional (avoids wrong SPA code inside a library).

---

## 10. PDF for sharing

From a machine with Node:

```powershell
cd C:\ICIMS\ai-context-kit\context-kit\docs
npx --yes md-to-pdf ai-workflow-phases.md
```

Mermaid in that PDF may not render; the numbered ticket path in §6 is the source of truth.

Proof example (measured, not invented): `job-dc/docs/reports/ATS-131433-final-report-2026-08-14.pdf`.

---

## Quick reference

```
SETUP (once per repo)
  Dry-run     → node scaffold-ai-context.mjs --repo <path>
  Apply       → same + --apply   (no --force on rich AGENTS.md)
  Then        → fill [CONFIRM], checklist-new-repo.md, lead commit

TICKET
  New ticket           → /analyze-ticket
  Scope corrected      → /refine-analysis
  Repo rule changed    → /update-context (leads)
  Code                 → /generate-code
  Tests                → unit then integration (e2e only if runner exists)
  Review               → /code-review
  Report               → /final-report
  PR                   → /create-pr
```

See also: `context-kit/README.md` · `scaffold/README.md` · `checklist-new-repo.md` · `docs/team-demo-briefing.md`
