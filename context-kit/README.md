<!-- # AI Context Kit -->

Reusable prompts, templates, and a **scaffold script** for creating or updating AI context files in any frontend repo (component libraries, SPAs, etc.).

> **Companion:** [ai-assisted-development-guide.md](../ai-assisted-development-guide.md)  
> **Org examples (optional):** [examples/](../examples/) — e.g. [icims/](../examples/icims/)

---

## What to share with the team

| Artifact | Path | When |
|----------|------|------|
| **Usage guide** | [ai-assisted-development-guide.md](../ai-assisted-development-guide.md) | Daily workflow |
| **Scaffold script** | [scaffold/README.md](./scaffold/README.md) | Auto-generate context for a repo |
| **Bootstrap (library)** | [prompts/bootstrap-new-dc-repo.md](./prompts/bootstrap-new-dc-repo.md) | Component library |
| **Bootstrap (SPA)** | [prompts/bootstrap-new-spa-repo.md](./prompts/bootstrap-new-spa-repo.md) | SPA |
| **Update prompt** | [prompts/update-existing-context.md](./prompts/update-existing-context.md) | `/update-context` |
| **Checklist** | [checklist-new-repo.md](./checklist-new-repo.md) | Verification |

**Standard slash commands** — always **Cursor + Claude + Copilot** (scaffold writes all three):

| Command | Purpose |
|---------|---------|
| `/analyze-ticket` | Spec + Scope contract + Test scope |
| `/update-context` | Lasting repo rules |
| `/generate-code` | Implement |
| `/generate-unit-tests` | Unit (hooks / utils) |
| `/generate-integration-tests` | Integration (component + MSW) |
| `/generate-e2e-tests` | E2e / automation (if repo has e2e runner) |
| `/code-review` | Review ticket files vs base |
| `/final-report` | Final ticket report after `/code-review` (includes review findings) |
| `/commit` | Commit, push, or open the PR (`/commit pr`); never merges |

**Every command:** [docs/command-rules.md](./scaffold/template-packs/shared/docs/command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply.

---

## Workflows

### A — Scaffold (fastest for many repos)

```powershell
node scaffold/scaffold-ai-context.mjs --repo <path> --apply
```

Fill `[CONFIRM]` → bootstrap prompt with **your** reference repo → checklist.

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
