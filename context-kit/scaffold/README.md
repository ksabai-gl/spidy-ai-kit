# AI Context scaffold

Detect repo stack and generate **AI context files** (dev + QA validation) for **any** frontend project.

> **Kit repo:** `ai-context-kit` — clone once, run against any repo.  
> **Org examples:** [../../examples/](../../examples/) (optional)

---

## Quick start

```powershell
cd C:\path\to\ai-context-kit\context-kit\scaffold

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
| Suggested skills | Optional — verify-ui, tanstack-query, i18n |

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
| `generic-frontend` | Fallback |

---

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
| Claude | `.claude/commands/` |
| Copilot | `.github/prompts/` + `.github/copilot-instructions.md` |

Every command follows [docs/command-rules.md](template-packs/shared/docs/command-rules.md): analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply; **do not create or edit until the user approves**.

**Output in target repo:** `.scaffold-ai-context/profile.json` + `report.md`

---

## Not included (by design)

- Full bulk agent-skills / generator sync (100+ files)
- Auto-commit / auto-push
- Perfect AGENTS.md without human review

Skills are **suggested**, not installed by the script.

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
  template-packs/
    shared/                    # All repos
    spa-vitest-playwright/     # E2e extras
    dc-vitest/
    ...
```

---

See also: [../README.md](../README.md)
