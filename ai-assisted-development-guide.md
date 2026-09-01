# AI-Assisted Development Guide (Component Libraries & SPAs)

> **Purpose:** Reusable reference for teams using Cursor, GitHub Copilot, and Claude with repo-specific context — not generic ChatGPT prompting.
>
> **Copy this file** into any repo as `docs/ai-assisted-development.md` and fill in the **Repository customization** section at the bottom.
>
> **Org-specific examples (optional):** [examples/icims/](./examples/icims/)

---

## Table of contents

1. [Why this exists](#1-why-this-exists)
2. [Normal AI vs context-backed AI](#2-normal-ai-vs-context-backed-ai)
3. [What gets loaded and when](#3-what-gets-loaded-and-when)
4. [Repository file layout](#4-repository-file-layout)
5. [Skills (minimal set)](#5-skills-minimal-set)
6. [Step-by-step: one-time repo setup](#6-step-by-step-one-time-repo-setup)
7. [Step-by-step: daily developer workflow](#7-step-by-step-daily-developer-workflow)
8. [Commands reference](#8-commands-reference)
9. [Before you ask AI to write code](#9-before-you-ask-ai-to-write-code)
10. [Educating the team (15-minute demo)](#10-educating-the-team-15-minute-demo)
11. [Do's and don'ts](#11-dos-and-donts)
12. [Maintenance](#12-maintenance)
13. [FAQ](#13-faq)
14. [Repository customization](#14-repository-customization)

---

## 1. Why this exists

Many frontend repos have **non-obvious conventions**: export rules, test helpers, i18n namespaces, data-fetch patterns, Storybook + MSW, library vs SPA boundaries, etc.

**Generic AI** does not know any of that. It will suggest:

- Wrong imports (`@testing-library/react` instead of `'test-utils'`)
- Wrong architecture (new global state when session hooks already exist)
- Wrong layer (fix in DC when the bug is in the consuming SPA)
- Patterns from random open-source projects, not your codebase

**Context files** inject your rules and structure **before every answer**, so AI starts from your repo — not from training data averages.

**Goal:** Shorter path from **Jira ticket → correct file → correct pattern → passing CI** — not “AI writes perfect code with zero review.”

---

## 2. Normal AI vs context-backed AI

| Aspect | Normal prompting | Context-backed (this setup) |
|--------|------------------|----------------------------|
| **Input** | Paste Jira into blank chat | Same Jira + repo rules auto-attached |
| **Discovery** | Guesses file names | Maps to real paths (`AGENTS.md`, folder AGENTS) |
| **Patterns** | Invents Redux / new context | Reuses existing hooks, session state, APIs |
| **Conventions** | Often violates lint/test rules | Knows `'test-utils'`, i18n namespaces, export rules |
| **Scope** | May fix wrong repo | Flags `[INFERRED — CONFIRM]` for DC vs SPA boundary |
| **Workflow** | Ad hoc every developer | Shared `/analyze-ticket`, `/code-review` commands |
| **Token cost** | Dump whole repo or long chats | Thin instructions + 3 skills on demand |
| **Review load** | More rework after PR comments | Fewer convention violations upfront |

### Example (typical bulk-selection ticket)

**Normal AI might say:**

- “Create a `BulkSelectionContext` with Redux”
- “Clear all selections in `useEffect` when profile opens”
- Add react-router logic (wrong — DC libraries have no router)

**Context-backed AI should say:**

- Selection already lives in **`useSelections`** + session storage
- List and carousel share state via **`sessionStatePrefix`**
- Preview may use a **separate** local selection map
- Fix = **partial deselect** (`updateSelections({ select: false, … })`), not clear all
- Confirm whether **parent SPA** also clears selection on navigation
- Tests import from **`'test-utils'`** only

That difference is the ROI.

---

## 3. What gets loaded and when

| Layer | Files | When used |
|-------|-------|-----------|
| **Canonical rules** | Root `AGENTS.md` | Every AI session in this repo (Cursor, Copilot, Claude via `CLAUDE.md`) |
| **Scoped rules** | `src/**/AGENTS.md` | When working under that folder (api, components, stories, …) |
| **Cursor commands** | `.cursor/commands/*.md` | When you type `/command-name` |
| **Copilot** | `.github/copilot-instructions.md`, `.github/instructions/*.md`, `.github/prompts/*.md` | Copilot Chat / agent in VS Code |
| **Claude** | `CLAUDE.md` → `@AGENTS.md`, `.claude/commands/` | Claude Code in repo |
| **Skills** | `.agents/skills/*/SKILL.md` | On demand when task matches (Query, i18n, UI verify) — **not** every message |

**Mental model:** `AGENTS.md` is like `.eslintrc` for the AI — constraints, not magic.

```mermaid
flowchart LR
  Jira[Jira ticket] --> T1["/analyze-ticket T1 reading"]
  T1 --> Accept{User accepts?}
  Accept -->|No| T1
  Accept -->|Yes| T2["T2 Scope + plan"]
  T2 --> AGENTS[AGENTS.md + instructions]
  AGENTS --> Dev[Developer confirms Ready]
  Dev --> Impl[Implement after yes]
  Impl --> Verify["/quality-gate"]
  Verify --> Review["/code-review"]
  Review --> Report["/final-report"]
  Report --> PR[Pull request]
```

---

## 4. Repository file layout

Thin, reviewable set (~15–25 files). **Do not** run a full bulk agent-skills / generator sync into project repos (100+ files, hard to validate).

```
repo-root/
├── AGENTS.md                          # Canonical source — update this first
├── CLAUDE.md                          # Points Claude to @AGENTS.md
├── skills-lock.json                   # Pins installed skills (optional)
├── docs/
│   ├── commands.md                    # Yarn scripts reference
│   ├── common-tasks.md                # How to add components, API, stories
│   ├── environment.md                 # Node, env vars (if needed)
│   └── ai-assisted-development.md     # Copy of this guide + repo appendix
├── .agents/skills/                    # Installed skills only (not full skills repo clone)
│   └── <your-org-skills>/             # e.g. verify-ui, query patterns, i18n
├── .cursor/commands/
│   ├── analyze-ticket.md
│   └── code-review.md
├── .claude/commands/                  # Mirror of Cursor commands (optional)
│   ├── analyze-ticket.md
│   └── code-review.md
├── .github/
│   ├── copilot-instructions.md        # Mirror of root AGENTS.md for Copilot
│   ├── instructions/                  # Path-scoped Copilot rules
│   │   ├── api.instructions.md
│   │   ├── components.instructions.md
│   │   ├── hooks.instructions.md
│   │   ├── stories.instructions.md
│   │   └── test-utils.instructions.md
│   └── prompts/
│       ├── analyze-ticket.prompt.md
│       ├── code-reviewer.prompt.md
│       ├── code-generator.prompt.md
│       ├── unit-test-generator.prompt.md
│       └── create-pr.prompt.md
└── src/
    ├── AGENTS.md                      # Optional: src-level rules
    ├── api/AGENTS.md
    ├── components/AGENTS.md           # DC libs with internal components
    └── test-utils/AGENTS.md
```

### Tool → file mapping

| Tool | Reads |
|------|--------|
| **Cursor** | `AGENTS.md`, `.cursor/commands/`, folder `AGENTS.md` |
| **GitHub Copilot** | `.github/copilot-instructions.md`, `.github/instructions/`, `.github/prompts/` |
| **Claude Code** | `CLAUDE.md`, `.claude/commands/` |
| **All (optional)** | `.agents/skills/` via `npx skills` |

**Rule:** Update **`AGENTS.md` first**, then reconcile Copilot mirrors.

---

## 5. Skills (optional)

Install **only** what the repo uses (0–3 typical). Use your organization's skills registry if you have one.

**Example (iCIMS):** see [examples/icims/README.md](./examples/icims/README.md).

| Skill (example names) | Use when |
|-------|----------|
| **query / data-fetch patterns** | Query keys, cache, mutations, invalidation |
| **i18n / translations** | New/changed UI strings, translation namespaces |
| **verify-ui** | Storybook / browser verification (when MCP available) |

**Do not install** bulk sync or unrelated skills unless explicitly needed.

**Do not commit** a nested skills-repo clone inside the project repo. Install via `npx skills add` or keep the clone as a **sibling** folder.

`skills-lock.json` must match what is on disk under `.agents/skills/` (if using skills).

---

## 6. Step-by-step: one-time repo setup

Use when onboarding a **new** DC or SPA repo to this pattern.

### 6.1 Plan (human)

- [ ] Confirm repo type: **DC library** vs **SPA**
- [ ] List public exports / main feature areas (e.g. CandidateList, filters, DataGrid)
- [ ] List yarn scripts (`docs/commands.md`)
- [ ] Decide which **skills** apply (0–3) — optional
- [ ] **Do not** run full bulk generator sync as primary approach

### 6.2 Create context files

- [ ] Write root **`AGENTS.md`** (overview, commands, structure, non-negotiables)
- [ ] Add **`src/**/AGENTS.md`** for api, components/hooks/stories/test-utils
- [ ] Add **`CLAUDE.md`** with `@AGENTS.md` reference
- [ ] Mirror for Copilot: **`copilot-instructions.md`** + **`.github/instructions/`**
- [ ] Add **`docs/common-tasks.md`**, **`docs/commands.md`**

### 6.3 Add workflows (commands)

- [ ] **`.cursor/commands/analyze-ticket.md`** — two-turn reading then plan; no code
- [ ] **`.cursor/commands/code-review.md`** — pre-PR checklist
- [ ] Mirror in **`.claude/commands/`** and **`.github/prompts/`**

### 6.4 Install skills

- [ ] Run `npx skills add …` if using org skills (see `examples/` in ai-context-kit)
- [ ] Verify **`skills-lock.json`** matches `.agents/skills/`
- [ ] Remove any stale skills: `npx skills remove <name>`

### 6.5 Verify

- [ ] Paste a sample Jira key into **`/analyze-ticket`** — Turn 1 restates the ticket and **stops** (no plan yet)
- [ ] Ask AI to write a test — uses **`'test-utils'`**, not RTL directly
- [ ] This repo’s quality gate from `package.json` still passes (lint / format if present / test / build — no accidental codegen)

---

## 7. Step-by-step: daily developer workflow

### Workflow A — New Jira ticket

| Step | Action |
|------|--------|
| 1 | Open repo in **Cursor** (or VS Code with Copilot) — workspace root = the repo |
| 2 | Optional: fill **developer prerequisite notes** (known files, assumptions, Figma links) |
| 3 | Run **`/analyze-ticket`** and paste the Jira key (or issue). Turn 1 restates Jira + linked Confluence — **stop**. |
| 4 | Accept or correct the reading. Then Turn 2: FRs, **Scope contract**, edge cases, **`[INFERRED — CONFIRM]`** |
| 5 | **Plan wrong?** Run **`/refine-analysis`** with v1 + corrections (do not re-analyze from scratch) |
| 6 | Answer **P0 questions** before coding |
| 7 | Reproduce in **Storybook** or local app if possible |
| 8 | **`/generate-code`** (or implement manually following plan) |
| 9 | **`/generate-unit-tests`** then **`/generate-integration-tests`** |
| 10 | Run **`/quality-gate`**. Re-read `package.json` (scripts can change). Report pass/fail. If fail: propose fixes → **stop**. **Fix** only after **yes**. **Continue despite fail** only if they say so **explicitly** (“continue anyway”). `yes` alone = fix, not waive. Do **not** invent Prettier or `sonar-scanner`. Sonar = CI after push if this repo has it. |
| 11 | Run **`/code-review`** on the ticket-file diff (do not run lint/test here). If `/quality-gate` failed without an explicit waive, stop. |
| 12 | Run **`/final-report`** (includes review findings) |
| 13 | **`/push-code`** → analyze files first; refuse unasked `.md`/kit; push this feature branch (does **not** merge `master`) |
| 14 | **`/create-pr`** → Bitbucket PR from this feature branch into **`master`** (does **not** merge) |

### Workflow B — Small fix / bug (skip full analyze if obvious)

| Step | Action |
|------|--------|
| 1 | Stay in repo workspace (context auto-loaded) |
| 2 | Point AI at specific file: “Fix X in `src/...` following AGENTS.md” |
| 3 | Run **`/quality-gate`** |
| 4 | **`/code-review`** before PR |

### Workflow C — Copilot-only developer

| Step | Action |
|------|--------|
| 1 | Open repo in VS Code |
| 2 | Use Copilot Chat with prompt from **`.github/prompts/analyze-ticket.prompt.md`** |
| 3 | Copilot reads **`copilot-instructions.md`** automatically in many flows |
| 4 | Same verify steps before PR |

---

## 8. Commands reference

**Playbook (input, steps, do / don’t, execution plan):** `context-kit/docs/slash-commands-playbook.md`  
**Classroom:** `context-kit/docs/classroom-training-plan.md` · **Workflow:** `context-kit/docs/ai-workflow-phases.md`

**Every command** (Cursor, Claude, Copilot) follows `docs/command-rules.md`:

1. Analyze **this** repo first (`package.json`, folders, `AGENTS.md`).
2. Do **not** invent files, tools, or tests that are not here.
3. Do **not** say N/A until you searched and can cite evidence.
4. Do **not** recommend extra slash commands unless they apply to this repo **and** this ticket.
5. If nothing relevant: say what you checked + ask — do not hallucinate or create placeholders.
6. Test commands do **not** rewrite production to go green.
7. **Preview → stop → yes → then apply.** Print will-apply vs will-ignore, **stop**, wait for **yes / apply / go**. Slash command ≠ permission to change files. Reviewer comments can be wrong. `/analyze-ticket` Turn 1 also stops before the plan.
8. **Git.** Do not commit, push, or open a PR until asked. **`/push-code`** analyzes files then pushes this feature branch (no unasked `.md`/kit; no merge of the PR base). **`/create-pr`** opens the Bitbucket PR (does not merge).
9. **Scaffold.** Do not `--overwrite-agents` on a rich `AGENTS.md` (job-dc, application-spa, prime). `--force` needs `--confirm-overwrite`. That pair refreshes commands and **keeps** `AGENTS.md`.
10. **Not enough information → stop and ask.** Do not invent AC, Confluence, or files.
11. **Smallest acceptable change.** No redundant code. IN SCOPE in this repo only.
12. **Context.** Re-read `AGENTS.md` every command. Ask permission before `/update-context`; after yes, follow the new context.
13. **Cross-repo / Confluence.** This ticket’s pages only. Plans per repo; code only in the owning repo.
14. **Crisp chat.** Tables and bullets. Exact plan / result only. No extra paragraphs.

### `/analyze-ticket`

**Purpose:** Two-turn requirement analysis. **Turn 1:** Jira + linked Confluence reading only. **Turn 2 (after yes):** repo-grounded Scope + plan. **No code changes.** Do not add `/jira-analysis`.

**Input:** Jira key (MCP fetch this issue only, or paste). Confluence: linked pages first; if none, search from summary/AC text. Ask for URL / paste / PDF only if search is empty or ambiguous. Do **not** crawl a space or invent PRD/SDR.

**Turn 1 output:** problem, AC, Jira vs Confluence, questions. Then **stop**. If Confluence is missing, **Need from you** and stop.

**Turn 2 output:**

- Summary and functional requirements (FR-1, FR-2, …)
- Business rules and edge cases
- File map (public vs internal components, api, hooks, stories, tests)
- DC vs SPA boundary notes
- Test / Storybook plan
- P0 blockers and readiness verdict

**Do:** cite real paths; mark leftovers LIMITED; missing Confluence → ask URL / paste / PDF.  
**Don’t:** write code; invent Playwright; invent PRD/SDR; treat Jira as 100% of the spec; invent another repo.

**When:** Start of every non-trivial ticket.

**Mandatory Turn 2 output:** Work phase (A/B/C), **Scope contract** (IN / OUT / LIMITED / IRRELEVANT), Conflicts (if any).

If leftover is another Git repo: **LIMITED** — do not invent it. Add that folder and run **`/cross-repo-ticket`**, or `/analyze-ticket` in that repo.

---

### `/cross-repo-ticket`

**Purpose:** One Jira that spans **two or more open repos** (2–5+). Same two turns as analyze. One Scope contract per repo, one PR per remote that changes. **No mixed patch. No code** until each changing repo is Ready: Yes.

**Input:** Jira (+ Confluence if you have it). **Every involved folder** must be in the Cursor workspace. Do not add unrelated ATS repos.

**Output:** Numbered merge order. Producers first, consumers last. Same Jira on every PR. Paths cited per repo. Repos with no code change: **no PR**.

**When:** `/analyze-ticket` named leftovers in other repos, or a reviewer asked to combine library + host (+ more).

---

### `/refine-analysis`

**Purpose:** Revise a prior `/analyze-ticket` **Turn 2** after PM/dev/lead corrections. **No code changes.** Corrections before a plan exists stay on analyze Turn 1.

**Input:** Prior analysis (v1) + bullet list of corrections.

**Output:**

- **Revision changelog** (v1 → v2 table)
- Updated **Scope contract**
- **Conflicts** if correction contradicts codebase
- Updated plan (delta); steps removed if OUT OF SCOPE
- Readiness for `/generate-code`

**When:** User corrects scope, files, or assumptions from v1 — **not** for lasting repo rules.

**Does not:** Edit `AGENTS.md` (use `/update-context` instead).

---

### `/update-context`

**Purpose:** Update `AGENTS.md` and Copilot mirrors when a **lasting** convention changes.

**When:** Leads / repo owners — export rules, test patterns, new folder conventions.

**Does not:** Apply one-ticket scope fixes (use `/refine-analysis`).

**Prompt:** `context-kit/prompts/update-existing-context.md`

---

### `/quality-gate`

**Purpose:** Run this repo’s quality scripts. Separate from `/code-review`.

**Follows:** `.cursor/commands/quality-gate.md`

**Behavior:** Re-read `package.json` each time (scripts can change). Run lint / format-if-present / test / build + dependency advisories (high/critical only, **60s max**; timeout = skipped). Table of pass/fail. If anything fails: propose the smallest fix → **stop**. **Fix** only after **yes**. **Continue despite fail** only if they say so **explicitly** (“continue anyway”). `yes` alone = fix, not waive. Do not invent Prettier, `sonar-scanner`, or Veracode. Do not patch `src/` to make tests pass unless the user approved that product fix.

**When:** After tests, before `/code-review`.

---

### `/code-review`

**Purpose:** Pre-PR review against repo rules. Does **not** run lint/test/build.

**Checks (typical):**

- `/quality-gate` passed this session **or** explicit continue-despite-fail
- Matches `AGENTS.md` conventions
- Tests use `'test-utils'`
- i18n: no hard-coded strings
- No hand-edited `package.json` exports (DC libs)
- Scope minimal — no drive-by refactors

**When:** After `/quality-gate` passed **or** an explicit waive, before `/final-report`. Findings go into the final report.

---

### `/generate-code`

**Purpose:** Implement a feature or fix following repo `AGENTS.md`, stack, and antipattern bans.

**Follows:** `.github/prompts/code-generator.prompt.md`

**Rules (typical DC):**

- Public API placement vs internal components
- TanStack Query factories in `src/api/` — no raw `fetch` in effects
- i18n, no router, no hand-edited exports
- Co-located tests + Storybook when UI/network behavior changes

**When:** After `/analyze-ticket` plan is approved.

---

### `/generate-unit-tests`

**Purpose:** **Unit** tests only (hooks / utils). Not full UI. Not e2e.

**Follows:** `.github/prompts/unit-test-generator.prompt.md`

**Gates:** >85% coverage, ESLint, Sonar. Import **`'test-utils'`**.

**When:** After `/generate-code`. Next: `/generate-integration-tests`.

---

### `/generate-integration-tests`

**Purpose:** **Integration** tests only (component + provider/router + MSW). Not unit. Not e2e.

**Follows:** `.github/prompts/integration-test-generator.prompt.md`

**When:** After `/generate-unit-tests`. SPA e2e is a separate command: `/generate-e2e-tests`.

**Do:** only changed UI/provider. **Don’t:** mix with unit; invent MSW if this repo has no that pattern.

---

### `/generate-e2e-tests`

**Purpose:** Browser e2e only if **this** repo already has Playwright, Cypress, or Selenium.

**When:** After integration, **only** if `package.json` has that runner. DC libraries usually have none — leftover goes to the host SPA.

**Do:** cite `package.json`. **Don’t:** add Playwright “because every app needs e2e.”

---

### `/final-report`

**Purpose:** Delivery evidence **after** `/code-review`. Measured tests, coverage, leftovers. No invented tokens.

**When:** After review, before `/create-pr`. Save `docs/reports/<TICKET>-…md`.

**Do:** actual pass/fail. **Don’t:** invent %; report before review.

---

### `/push-code`

**Purpose:** Push the **current feature branch** to origin. Does **not** merge `master`. Does **not** open a PR.

**Follows:** `.cursor/commands/push-code.md`

**Key behavior:**

- **Analyze files first:** `git diff --name-only master...HEAD`. Classify each path (ticket / kit / extra `.md` / junk / secret)
- Do **not** push unasked `.md` (`AGENTS.md`, commands, kit docs), `.scaffold-ai-context/`, reports, coverage, or secrets
- If kit/md/junk is already committed: **stop**. Propose a ticket-only branch. Do not create it until **yes**
- Show branch, file table, and commits to push → **stop**. Push only after **yes**
- Refuse if current branch is `master` (or this repo’s PR base)
- After yes: `git fetch`, `git pull --ff-only` if the branch is on the remote, `git push -u origin HEAD` (no `--force`). Do **not** `git merge origin/master`
- Then tell them to run `/create-pr`

**When:** After `/final-report`, before `/create-pr`.

---

### `/create-pr`

**Purpose:** Open a **Bitbucket** PR from the **feature branch** into **`master`**. Creating the PR is **not** merging it.

**Follows:** `.github/prompts/create-pr.prompt.md`

**Key behavior:**

- Draft the PR (branch, title, body) and **stop**. Create the PR only after **yes**
- `/quality-gate` passed this session **or** the user **explicitly** waived. Failed gate + `/create-pr` is not a waive. List waived failures in the PR body. Do not invent `sonar-scanner`; Sonar is CI after push if this repo has it
- Branch must already be on origin. If not: **stop** and tell them `/push-code` first
- After yes: create the Bitbucket PR (REST with `BITBUCKET_TOKEN`, or GitLens). Do **not** `git merge origin/<PR base>`. Do **not** merge/decline the PR
- If the branch mixes ticket work + agent/docs commits, **propose** `feat/<TICKET>-<slug>` from `master` with ticket-only files — do not create it until approved
- Uses Bitbucket REST / GitLens — **not** `gh pr create`
- PR body: Summary, Scope, Test plan, Risk

**When:** After `/push-code`, ready to open the PR.

**Reference implementation:** a similar repo in your org with the full command set (see `examples/` in ai-context-kit).

---

### `/address-review`

**Purpose:** Classify reviewer comments after `/create-pr`. Same command to **re-verify** after you push.

**Input:** PR URL + pasted comments (MCP optional; URL-only often fails SSO).

**Do:** analysis first (valid / invalid / partial); **stop**; fix only after approval; ticket branch only; other remotes LIMITED; push only if asked.  
**Don’t:** analyze and edit in the same turn; implement every comment; apply a suggested patch that undoes the ticket; auto-push; mix kit files.

---

## 9. Before you ask AI to write code

Provide (in chat or prerequisite notes):

| Item | Why |
|------|-----|
| Jira link + acceptance criteria | Defines done |
| Known files / similar feature | Reduces wrong-file fixes |
| **“I assume…”** lines | Surfaces guesses for review |
| Figma / UX attachment | UI tickets |
| Repro steps | Bug tickets |
| Which profile/surface (Job, Candidate, App) | Cross-repo scope |

**Developer prerequisite template:** see `developer-prerequisite-notes-template.md` in the shared `ai-context-kit`.

---

## 10. Educating the team (15-minute demo)

Run live in a team meeting — same ticket, two runs.

### Part A — Normal AI (2 min)

1. New chat **outside** repo context (or generic ChatGPT).
2. Paste Jira ticket only.
3. Ask: “Where should I fix this?”
4. Show: generic advice, wrong patterns, missing real file names.

### Part B — Context-backed (5 min)

1. Open repo in Cursor.
2. Run **`/analyze-ticket`** with same ticket.
3. Show: real hooks/files, partial fix vs rewrite, P0 questions.
4. Open **`AGENTS.md`**: “This is why it didn’t suggest Redux.”

### Part C — Convention save (3 min)

Ask both: “Write a test for this feature.”

- Normal → `import { render } from '@testing-library/react'`
- Repo context → `import { render, screen } from 'test-utils'`

### Part D — Close (2 min)

- Context = **guardrails**, not autopilot
- **`AGENTS.md`** is team-owned — update when conventions change
- Track: time to first correct file, PR review rounds

---

## 11. Do's and don'ts

### Do

- Work with **repo root** as workspace folder
- **`/analyze-ticket`** before non-trivial work
- Update **`AGENTS.md` first**, then Copilot mirrors
- Run **`/quality-gate`** before `/code-review` — live `package.json` scripts; **stop** if fail; fix after yes **or** explicit continue-despite-fail; do not invent Prettier or `sonar-scanner`
- Keep **skills minimal** — remove unused ones
- Mark unknowns **`[INFERRED — CONFIRM]`** in plans

### Don't

- Paste tickets into random ChatGPT without repo context
- Commit nested **skills-repo** clone inside project repo
- Run full **bulk generator sync** (100+ unreviewed files)
- Trust AI output without tests and human review
- Hand-edit **`package.json` exports`** in DC libs (use `scripts/build.ts` pattern)
- Import **`@testing-library/react`** directly in tests
- Invent files, tools, or tests that are not in **this** repo
- Answer **N/A** or list extra slash commands before searching `package.json` / folders
- Change production code, weaken assertions, or `.skip` a test so a new test/automation goes green — **report the failure** for developers

---

## 12. Maintenance

| Event | Action |
|-------|--------|
| New convention (e.g. new test helper) | Update `AGENTS.md` + relevant folder AGENTS + Copilot instructions |
| New major feature area | Add `.github/instructions/<area>.instructions.md` if Copilot needs scope |
| New skill needed | `npx skills add …`, update `skills-lock.json` |
| Skill removed | `npx skills remove …`, sync lock file |
| Command workflow change | Update `.cursor/commands/` + `.github/prompts/` + `.claude/commands/` |
| Onboarding new repo | Copy this guide + fill §14 customization |

Review **`AGENTS.md` accuracy** quarterly or when onboarding new devs.

---

## 13. FAQ

**Q: Can't I just paste AGENTS.md into chat myself?**  
A: Yes, but people won't do it every time. Commands and Copilot instructions automate it.

**Q: Does this eliminate hallucinations?**  
A: No. It reduces wrong-layer and wrong-pattern suggestions. Human review and tests remain required.

**Q: Why not use a full org-wide agent-skills generator for everything?**  
A: It produces too many files to review, burns tokens, and is hard to keep accurate per repo. Thin context + optional skills is intentional.

**Q: What if the fix is in the SPA, not the DC?**  
A: `/analyze-ticket` should flag that as LIMITED. Add **every involved** repo to the workspace and run **`/cross-repo-ticket`**. One PR per remote, producers first.

**Q: Copilot vs Cursor — do we maintain two systems?**  
A: One canonical **`AGENTS.md`**. Copilot files are mirrors; Cursor uses AGENTS + commands directly.

**Q: Where do personal notes live?**  
A: Outside the repo (e.g. shared `ai-context-kit/`) or team wiki — not required for AI runtime.

---

## 14. Repository customization

> **Fill this section when copying into a specific repo.** Delete instructions above that don't apply.

### Context kit (create / update context files)

To **bootstrap a new repo** or **update** existing AI context, use the shared kit:

| Resource | Location |
|----------|----------|
| Kit index | `ai-context-kit/context-kit/README.md` |
| Bootstrap prompt (library) | `ai-context-kit/context-kit/prompts/bootstrap-new-dc-repo.md` |
| Bootstrap prompt (SPA) | `ai-context-kit/context-kit/prompts/bootstrap-new-spa-repo.md` |
| Update prompt | `ai-context-kit/context-kit/prompts/update-existing-context.md` |
| Templates | `ai-context-kit/context-kit/templates/` |
| New repo checklist | `ai-context-kit/context-kit/checklist-new-repo.md` |

**Full command set:** copy from a **similar reference repo in your org** (see `ai-context-kit/examples/`).

### Repo identity

| Field | Value |
|-------|-------|
| **Repository name** | _e.g. my-component-lib_ |
| **Type** | _DC library / SPA_ |
| **Stack** | _e.g. React 19, Vite 5, MUI 5, Storybook 8, TanStack Query v5_ |
| **Package manager** | _Yarn only_ |

### Key paths (for analyze-ticket focus)

| Area | Path | Notes |
|------|------|-------|
| Public components | _e.g. `src/*.tsx`_ | Auto-exported via build script |
| Internal components | _e.g. `src/components/`_ | |
| API / queries | _e.g. `src/api/`_ | |
| Hooks | _e.g. `src/hooks/`_ | |
| Stories | _e.g. `src/stories/`_ | CSF3 + MSW |
| Tests | _e.g. `'test-utils'`_ | |

### Public components / feature areas

_List main exported components or domains for analyze-ticket grounding:_

- _e.g. MyList, MyCarousel, ProfileHeader_

### i18n namespaces

- _e.g. `my-lib`, `common`_

### Installed skills

- [ ] _your-org query/data skill_
- [ ] _your-org i18n skill_
- [ ] verify-ui (if applicable)
- [ ] _other: ___

### Repo-specific non-negotiables

_Add anything not covered by generic AGENTS template:_

- _e.g. No router — library only_
- _e.g. Do not hand-edit package.json exports_
- _e.g. Feature flags: september2025EnhancementsEnabled_

### Parent / sibling repos (for scope questions)

| Repo | Role |
|------|------|
| _e.g. my-app-spa_ | Consumes library, owns routing / app shell |
| _e.g. org-agent-skills_ | Skill source only — sibling clone, not nested |

### Team contacts

| Role | Name |
|------|------|
| Context file owner | |
| UX / PM for AC questions | |

---

## Quick reference card (print / Slack pin)

```
NEW TICKET
  1. Open repo in Cursor
  2. /analyze-ticket + Jira key
     T1 reading → stop → accept/correct → T2 Scope + plan
  3. Plan wrong? → /refine-analysis (v1 + corrections)
  4. Confirm Scope contract & P0
  5. /generate-code (only if Ready: Yes)
  6. /generate-unit-tests
  7. /generate-integration-tests
  8. /quality-gate (re-read package.json; stop if fail; fix after yes or explicit continue-despite-fail)
  9. /code-review
  10. /final-report
  11. /push-code
  12. /create-pr
  13. Reviewer comments? /address-review (analyze first; fix after you approve; re-run after push)

REPO RULE CHANGED → /update-context (leads)
SOURCE OF TRUTH: AGENTS.md
```

---

_Last updated: 2026-08 — generic template for iCIMS DC/SPA repos._
