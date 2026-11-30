# AI Context scaffold

Detect repo stack and generate **AI context files** (dev + QA validation) for **any** frontend project.

> **Kit repo:** `ai-kit` — clone once, run against any repo.  
> **Org examples:** [../../examples/](../../examples/) (optional)  
> **Copilot parity:** `.github/prompts/<name>.prompt.md` must contain the **full** Cursor command body (not a stub). After editing `.cursor/commands/`, run `.\sync-copilot-prompts-from-cursor.ps1` in this folder (or re-scaffold packs).

---

## Quick start

```powershell
cd C:\path\to\ai-kit\context-kit\scaffold

# 1. Dry-run — profile + file plan only
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo

# 2. Apply — write missing files only (skips existing)
node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply

# 3. Refresh existing command files (keeps AGENTS.md — do not add --overwrite-agents)
node scaffold-ai-context.mjs --repo C:\ICIMS\job-dc --apply --force --confirm-overwrite
node scaffold-ai-context.mjs --repo C:\ICIMS\application-spa --apply --force --confirm-overwrite
```

Or:

```powershell
.\scaffold-ai-context.ps1 -RepoPath C:\ICIMS\my-repo
.\scaffold-ai-context.ps1 -RepoPath C:\ICIMS\my-repo -Apply
.\scaffold-ai-context.ps1 -RepoPath C:\ICIMS\my-repo -Apply -Force -ConfirmOverwrite
```

### Bulk re-run across every repo

Use `rescaffold-all.ps1` when the kit ships new command files or the hard-gate rules change — it walks every sibling repo and re-applies. **No hardcoded paths**: kit + repos root come from args, env vars, or the script location.

```powershell
# Dry-run every repo under a root
.\rescaffold-all.ps1 -ReposRoot C:\ICIMS

# Apply to every repo
.\rescaffold-all.ps1 -ReposRoot C:\ICIMS -Apply

# Just a few named repos
.\rescaffold-all.ps1 -ReposRoot C:\ICIMS -Repos person-spa,job-spa -Apply

# Force refresh command files (still leaves AGENTS.md alone)
.\rescaffold-all.ps1 -ReposRoot C:\ICIMS -Apply -Force
```

Env-var alternatives (set once):

```powershell
setx AI_KIT_PATH   "D:\tools\ai-kit"
setx AI_CONTEXT_REPOS_ROOT "C:\work"
```

### `/setup-context` slash command

Every repo also gets a `/setup-context` command (`.github/prompts/setup-context.prompt.md`, `.cursor/commands/setup-context.md`). When any other `/command` finds its prompt file missing, the assistant — per `docs/command-rules.md` → **Slash command discipline** — must stop and tell the user to run `/setup-context` first. **Never freehand.**

---

## What it detects

| Signal | Source |
|--------|--------|
| DC vs SPA vs frontend | Storybook, TanStack Router, folders |
| Unit test runner | vitest, jest, mocha in package.json |
| Static admin | Makefile + Dockerfile / docker-compose (no package.json) |
| E2e tool | playwright, cypress, selenium |
| React/Vite versions | package.json |
| Bitbucket project/repo | `git remote` |
| Default branch | `origin/HEAD` |
| Skills to generate | `@tanstack/react-query` → `tanstack-query-best-practices`; i18n dep → `i18n-extraction` |

---

## Template packs

| Pack | When |
|------|------|
| `dc-vitest` | Storybook DC library |
| `spa-vitest-playwright` | SPA + Playwright |
| `spa-vitest-cypress` | SPA + Cypress |
| `spa-vitest-selenium` | SPA + Selenium (minimal) |
| `spa-vitest-only` | SPA, no e2e detected |
| `static-make-docker` | Legacy HTML/JS admin — Makefile + Docker (no package.json) |
| `qa-automation` | Test-automation repo: Playwright / Cypress / WebdriverIO and no app code (also a runner config with no package.json). `/qa` first, no UI app guidance. Force: `--profile qa-automation` |
| `generic-frontend` | Fallback |

---

A repo that already has its **own** `AGENTS.md` (no kit marker) keeps it. The kit rules go to `docs/ai-kit-agents.md`; a new `CLAUDE.md` includes it, a new Copilot file links it, and `.cursor/rules/ai-kit.mdc` makes Cursor apply it.

## After apply

1. Review `AGENTS.md` — fill **[CONFIRM]** placeholders
2. Open target repo in Cursor + add **reference repo** to workspace
3. Paste bootstrap prompt from `../prompts/bootstrap-new-*-repo.md`
4. AI enriches context from reference repo
5. Run `../checklist-new-repo.md`
6. Commit when lead approves

**Every slash command is written for all three tools:**

| Tool | Path |
|------|------|
| Cursor | `.cursor/commands/` |
| Claude | `.claude/commands/` (the procedure, plus a `description` frontmatter) |
| Copilot | `.github/prompts/` + `.github/copilot-instructions.md` |

Every command follows [docs/command-rules.md](template-packs/shared/docs/command-rules.md): analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply; **do not create or edit until the user approves**.

**Skills** (`.claude/skills/<name>/SKILL.md`, `.cursor/rules/<name>.mdc`, `.github/instructions/<name>.instructions.md`) are generated for whichever ids this repo's profile detects (see `skills/` — currently `tanstack-query-best-practices`, `tanstack-router-best-practices`, `tanstack-integration-best-practices`, `i18n-extraction`). The `ticket` skill is the exception: it ships from `template-packs/shared` for every stack. A skill loads when its `description` (Claude/Cursor) or `applyTo` glob (Copilot) matches. Add a detected skill by copying an existing folder under `skills/` and registering its id in `detect-profile.mjs`.

**Output in target repo:** `.scaffold-ai-context/profile.json` + `report.md`

---

## Validate the kit itself

Before opening a PR against this kit, confirm every template pack still renders cleanly (no unresolved
`{{VAR}}` placeholders, valid JSON templates, commands mirrored across Cursor/Claude/Copilot):

```powershell
npm run validate
```

See [../../CONTRIBUTING.md](../../CONTRIBUTING.md) for the versioning policy and pack-authoring checklist.

---

## Not included (by design)

- Full bulk agent-skills / generator sync (100+ files)
- Auto-commit / auto-push
- Perfect AGENTS.md without human review
- A skills marketplace or versioned skill packages (see `icims-agent-skills`-style tools for that) —
  this kit writes skill files directly into the repo, same as it does for commands and docs.

---

## Repo layout

```
context-kit/scaffold/
  scaffold-ai-context.mjs      # CLI
  scaffold-ai-context.ps1      # Windows wrapper
  lib/
    detect-profile.mjs
    generate.mjs
    apply.mjs
    validate-kit.mjs
  fragments/
    backend/                   # Shared Cursor/Claude/Copilot commands for short backend packs
  skills/                      # tanstack-query/router/integration-best-practices, i18n-extraction
  template-packs/
    shared/                    # All repos
    spa-vitest-playwright/     # E2e extras
    qa-automation/             # Test-only repos: QA AGENTS.md, testing doc, excludes UI app rules
    dc-vitest/
    dotnet/ go/ php/ ...       # pack-meta.json + deltas; commands from fragments/backend
    ...
```

---

See also: [../README.md](../README.md)
