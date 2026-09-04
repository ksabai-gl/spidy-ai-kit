# AI Context Kit

Reusable prompts, templates, and a **scaffold script** for creating or updating AI context files in any frontend repo (component libraries, SPAs, etc.).

> **Companion:** [ai-assisted-development-guide.md](../ai-assisted-development-guide.md)  
> **Org examples (optional):** [examples/](../examples/) — e.g. [icims/](../examples/icims/)

---

## What to share with the team

| Artifact | Path | When |
|----------|------|------|
| **Process guidance (start here)** | [docs/process-guidance.md](./docs/process-guidance.md) | Steps 0–6: setup, model, plugins, connections, first PR |
| **Usage guide** | [ai-assisted-development-guide.md](../ai-assisted-development-guide.md) | Daily workflow |
| **Slash commands playbook** | [docs/slash-commands-playbook.md](./docs/slash-commands-playbook.md) | Each command: input, steps, do / don’t |
| **Workflow / setup** | [docs/ai-workflow-phases.md](./docs/ai-workflow-phases.md) | Scaffold + ticket path |
| **Classroom plan** | [docs/classroom-training-plan.md](./docs/classroom-training-plan.md) | Training + execution plan |
| **Why this / full Q&A** | [docs/team-demo-briefing.md](./docs/team-demo-briefing.md) | One ticket both ways, benefits, limits, every question answered |
| **Scaffold script** | [scaffold/README.md](./scaffold/README.md) | Auto-generate context for a repo |
| **Bootstrap (library)** | [prompts/bootstrap-new-dc-repo.md](./prompts/bootstrap-new-dc-repo.md) | Component library |
| **Bootstrap (SPA)** | [prompts/bootstrap-new-spa-repo.md](./prompts/bootstrap-new-spa-repo.md) | SPA |
| **Update prompt** | [prompts/update-existing-context.md](./prompts/update-existing-context.md) | `/update-context` |
| **Checklist** | [checklist-new-repo.md](./checklist-new-repo.md) | Verification |

**Standard slash commands** — always **Cursor + Claude + Copilot** (scaffold writes all three):

| Command | Purpose |
|---------|---------|
| `/analyze-ticket` | Two turns: Jira headline + description + this repo + type + **Repos** table (this repo enough?); confirm; then Scope + plan after yes |
| `/cross-repo-ticket` | Same two turns; 2+ repos → one PR per remote (producers first) |
| `/refine-analysis` | Correct v1 analysis |
| `/update-context` | Lasting repo rules |
| `/generate-code` | Implement |
| `/generate-unit-tests` | Unit (hooks / utils) |
| `/generate-integration-tests` | Integration (component + MSW) |
| `/generate-e2e-tests` | E2e / automation (if repo has e2e runner) |
| `/quality-gate` | Live `package.json` scripts; report; **stop** if fail; fix after yes **or** explicit continue-despite-fail |
| `/code-review` | Review ticket files vs base (not lint/test) |
| `/final-report` | Final ticket report after `/code-review` (includes review findings) |
| `/push-code` | Push this feature branch (no merge of PR base) |
| `/create-pr` | Open Bitbucket PR from feature branch (does **not** merge) |
| `/address-review` | Reviewer comments → analyze first, stop; fix after approval. Re-run after push to re-verify |

**Every command:** [docs/command-rules.md](./scaffold/template-packs/shared/docs/command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply; **human approval before create / edit**.

---

## Workflows

### A — Scaffold (fastest for many repos)

```powershell
cd C:\ICIMS\ai-context-kit\context-kit\scaffold

# First time (missing files only)
node scaffold-ai-context.mjs --repo <path> --apply

# Refresh commands after a kit change (keeps AGENTS.md)
node scaffold-ai-context.mjs --repo C:\ICIMS\job-dc --apply --force --confirm-overwrite
node scaffold-ai-context.mjs --repo C:\ICIMS\application-spa --apply --force --confirm-overwrite
```

Never `--overwrite-agents` on a rich `AGENTS.md`. Fill `[CONFIRM]` → bootstrap prompt with **your** reference repo → checklist.

### B — Bootstrap (full quality)

1. Open target repo + add **similar reference repo** from your org to workspace.
2. Paste bootstrap prompt → approve plan → implement.
3. Checklist + optional skills.

### C — Update conventions

`/update-context` or [update-existing-context.md](./prompts/update-existing-context.md).

---

## Avoid

| Avoid | Use instead |
|-------|-------------|
| Bulk 100+ file generator sync | This thin kit + scaffold |
| Hardcoding another repo's name in target `AGENTS.md` | Placeholders + read actual repo |
| Mandatory skills | Optional 0–3 per repo |

---

## Reference repos

**Do not hardcode in generated files.** Pick a similar repo **in your organization** when bootstrapping.

iCIMS teams: see [examples/icims/README.md](../examples/icims/README.md).
