# AI workflow phases — when to use what

> Share with the team. Context files apply in **every phase**; **commands** change by phase.

---

## Context files (always on)

| Layer | Applies when |
|-------|----------------|
| `AGENTS.md` | Every Cursor / Copilot / Claude session in the repo |
| `.github/instructions/` | Copilot in matching paths |
| Skills (3) | On demand when task matches |
| Commands | You invoke explicitly (`/analyze-ticket`, etc.) |

**Context files do not auto-update from ticket chat.** Ticket corrections use **`/refine-analysis`**. Lasting repo rules use **`/update-context`** (leads).

---

## Phase matrix

| Phase | Typical input | Start with | Scope strictness | Ready for code when |
|-------|---------------|------------|------------------|---------------------|
| **A — Production / sustenance** | Prod bug, hotfix, validation failure | `/analyze-ticket` (short) or `/refine-analysis` if repro known | **Minimal** — smallest safe change | Scope contract signed; repro confirmed |
| **B — Enhancement** | Jira story in existing module | `/analyze-ticket` full | **Strict** IN / OUT / LIMITED | P0 answered; **Ready: Yes** |
| **C — New capability / PRD** | PRD, epic, unclear design | `/analyze-ticket` + human PRD review | IN draft; defer v2 to **LIMITED** | P0 + design sign-off |
| **D — AI context only** | New convention, new command | `/update-context` | N/A | Plan approved (leads) |

---

## Command flow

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

| Step | Command | Output |
|------|---------|--------|
| 1 | `/analyze-ticket` | Spec + plan + **Scope contract** (v1) |
| 2 | `/refine-analysis` | Revised plan + **changelog v1→v2** (after PM/dev corrections) |
| 3 | `/generate-code` | Implementation (only if **Ready: Yes**) |
| 4 | `/generate-unit-tests` | Unit tests (hooks / utils) |
| 5 | `/generate-integration-tests` | Integration tests (component + MSW) |
| 6 | `/code-review` | Review ticket files vs base |
| 7 | `/final-report` | Final ticket report (tests, coverage, **code-review findings**, leftovers, PR ready) |
| 8 | `/create-pr` | Bitbucket PR |

**Repo rules changed?** → `/update-context` (not `/refine-analysis`).

---

## Scope contract (required in every analyze / refine)

Every analysis **must** include:

| Label | Meaning |
|-------|---------|
| **IN SCOPE** | Will implement in this ticket |
| **OUT OF SCOPE** | Explicitly excluded — do not touch |
| **LIMITED** | Partial, host-only, or follow-up ticket |
| **IRRELEVANT** | Mentioned but no work |

Reviewers should reject plans missing **OUT OF SCOPE**.

---

## When the user corrects the analysis

| Do | Don't |
|----|-------|
| Run **`/refine-analysis`** with corrections pasted | Re-run full `/analyze-ticket` from scratch (unless ticket changed) |
| Treat user corrections as **authoritative** for product/scope | Auto-edit `AGENTS.md` for one-ticket fixes |
| Document **Conflicts** if correction contradicts code | Silently adopt wrong user statements |
| Promote to `AGENTS.md` only if **lasting** API/convention | Put Jira IDs in AGENTS.md |

---

## Conflicts (how AI responds)

If user input contradicts the codebase:

```markdown
## Conflict
- **Your note:** …
- **Codebase:** `path/file.ts` shows …
- **Recommendation:** … — confirm before `/generate-code`
```

Proceed to code only after explicit confirmation on conflicts.

---

## Quick reference

```
New ticket           → /analyze-ticket
Scope corrected      → /refine-analysis
Repo rule changed    → /update-context (leads)
Code (scope signed)  → /generate-code
Tests                → /generate-unit-tests then /generate-integration-tests
                       (only the layers this ticket changed — do not invent or skip with N/A without evidence)
E2e                  → /generate-e2e-tests only after confirming this repo has a runner (`package.json`)
Code review          → /code-review
Final report         → /final-report (includes review findings)
PR                   → /create-pr
```

See also: [ai-assisted-development-guide.md](../../ai-assisted-development-guide.md)
