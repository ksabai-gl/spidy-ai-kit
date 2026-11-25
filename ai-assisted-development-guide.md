# AI-Assisted Development Guide (Component Libraries & SPAs)

> **Purpose:** Reusable reference for teams using Cursor, GitHub Copilot, and Claude with repo-specific context — not generic ChatGPT prompting.
>
> **Copy this file** into any repo as `docs/ai-assisted-development.md` and fill in the **Repository customization** section at the bottom.
>
> **Org-specific examples (optional):** [examples/icims/](./examples/icims/)
>
> **Version 2:** daily work is `/ticket` → `/check` → `/ship`, and `/qa` for testing. Each thinking step runs as a sub-agent; checks are scripts. One page: [docs/QUICKSTART.md](./docs/QUICKSTART.md).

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
│   └── <your-org-skills>/             # e.g. query patterns, i18n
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

### 6.3 Install the kit

- [ ] First repo: `node <kit>\context-kit\scaffold\scaffold-ai-context.mjs --repo <repo> --apply`
- [ ] More repos: `/setup context yes` · refresh later: `/sync-context` or `/sync-context-all`
- [ ] It writes the 25 commands for Cursor, Claude Code and Copilot, the agents (`.claude/agents`, `.cursor/agents`, `.github/agents`), scripts, hooks and docs. `AGENTS.md` is never overwritten

### 6.4 Connect tools and skills

- [ ] `/setup integrations yes` — Jira, Confluence, GitHub or Bitbucket tokens in `~/.ai-kit/`
- [ ] Skills are generated from the dependencies the scaffold finds (0–3). No bulk skill sync

### 6.5 Verify

- [ ] `/help` lists `/ticket`, `/check`, `/ship`, `/qa`
- [ ] Paste a closed ticket into `/ticket` — the plan names real files and **stops** for yes
- [ ] `/check` prints the gate command; `/check yes` runs this repo's real scripts

---

## 7. Step-by-step: daily developer workflow

### Workflow A — New ticket (developer)

| Step | Action |
|------|--------|
| 1 | Open the repo as the workspace root (Cursor, Claude Code, or VS Code + Copilot) |
| 2 | `/ticket ATS-123` — or paste the headline + description, or say "work on ATS-123" |
| 3 | Plan (two tables: Scope IN / OUT, Files) → reply **yes**, or correct it in one line |
| 4 | Code preview → **yes** → the coder edits only the plan's files |
| 5 | Test preview (unit / integration / e2e as needed, in parallel) → **yes** → tests written and run by a script |
| 6 | `/check yes` — gate → review score (target 85; Critical = do not merge) → report PDF |
| 7 | `/ship yes` — commit → push → PR. It never merges; a reviewer does |
| 8 | Reviewer comments → discuss in chat, then `/generate-code` (preview → yes), then `/commit push` |

### Workflow B — QA

| Step | Action |
|------|--------|
| 1 | `/qa ATS-123` (all) or `/qa ATS-123 api` · `ui` · `regression` · `cd` |
| 2 | Approve the layers and test cases, then the test preview |
| 3 | Scripts run the new tests, the existing tests the change affects (`/qa affected`), and CD suites against a test environment |
| 4 | `/qa report yes` — the QA report PDF |

### Workflow C — Small fix

| Step | Action |
|------|--------|
| 1 | `/ticket` with a one-line paste — the plan stays small |
| 2 | `/check yes`, then `/ship yes` |

---

## 8. Commands reference

`/help` lists the daily commands, `/help advanced` the step commands, and `/help <command>` explains one. The full do / don't table is `docs/commands.md` in each scaffolded repo; agent mode is `docs/agents.md`.

| Who | Command | Model? |
|---|---|---|
| Dev | `/ticket` — plan → code → tests in sub-agents | yes |
| Dev | `/check` — gate → review → report | no |
| Dev | `/ship` — commit → push → PR | no |
| QA | `/qa <KEY> [unit · integration · e2e · ui · api · regression · cd · all]`; `/qa affected` · `/qa cd` · `/qa report` are scripts | writing only |
| All | `/setup` · `/help` | no |
| Lead | `/cross-repo-ticket` · `/create-sdr` · `/update-context` | yes |
| Steps | `/analyze-ticket` · `/generate-code` · `/generate-unit-tests` · `/generate-integration-tests` · `/generate-e2e-tests` · `/generate-ui-tests` · `/generate-api-tests` · `/generate-regression` · `/quality-gate` · `/code-review` · `/final-report` · `/commit` · `/setup-context` · `/setup-integrations` · `/sync-context` · `/sync-context-all` | mixed |

Every command follows `docs/command-rules.md`: analyze this repo first, invent nothing, no N/A without evidence, preview → stop → yes before any write, tests never patch product code, never merge or force-push.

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

**Developer prerequisite template:** see `developer-prerequisite-notes-template.md` in the shared `ai-kit`.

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
A: Outside the repo (e.g. shared `ai-kit/`) or team wiki — not required for AI runtime.

---

## 14. Repository customization

> **Fill this section when copying into a specific repo.** Delete instructions above that don't apply.

### Context kit (create / update context files)

To **bootstrap a new repo** or **update** existing AI context, use the shared kit:

| Resource | Location |
|----------|----------|
| Kit index | `ai-kit/context-kit/README.md` |
| Bootstrap prompt (library) | `ai-kit/context-kit/prompts/bootstrap-new-dc-repo.md` |
| Bootstrap prompt (SPA) | `ai-kit/context-kit/prompts/bootstrap-new-spa-repo.md` |
| Update prompt | `ai-kit/context-kit/prompts/update-existing-context.md` |
| Template packs (SoT) | `ai-kit/context-kit/scaffold/template-packs/` |
| New repo checklist | `ai-kit/context-kit/checklist-new-repo.md` |

**Full command set:** copy from a **similar reference repo in your org** (see `ai-kit/examples/`).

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
DEV     /ticket ATS-123   plan → yes → code → yes → tests → yes
        /check yes        gate → review (85, Critical = stop) → report
        /ship yes         commit → push → PR (never merges)
QA      /qa ATS-123 [api|ui|regression|cd|all]   → /qa report yes
        /qa affected      existing tests the change affects (script)
        /qa cd <url> yes  post-deploy suites (script, never prod)
SETUP   /setup integrations yes · /setup context yes · /setup sync-all yes
LOST    /help · /help advanced
RULE CHANGED → /update-context (leads)    SOURCE OF TRUTH: AGENTS.md
```

---

_Last updated: 2026-11 — kit v2.0.0._
