# AI Context Kit

Generic toolkit for **AI-assisted development** — scaffold context files (dev + QA) for any frontend repo.

> **Org-specific examples:** [examples/icims/](./examples/icims/) (optional — iCIMS reference repos, skills URLs)

---

## Quick start

```powershell
cd context-kit\scaffold
node scaffold-ai-context.mjs --repo C:\path\to\your-repo          # dry-run
node scaffold-ai-context.mjs --repo C:\path\to\your-repo --apply  # generate files
```

Then: fill `[CONFIRM]` in `AGENTS.md`, run bootstrap prompt, [checklist-new-repo.md](./context-kit/checklist-new-repo.md).

---

## Contents

| Path | Purpose |
|------|---------|
| [context-kit/scaffold/](./context-kit/scaffold/) | Auto-detect stack + generate context |
| [context-kit/prompts/](./context-kit/prompts/) | Bootstrap + update prompts |
| [context-kit/scaffold/template-packs/](./context-kit/scaffold/template-packs/) | Scaffold template packs (SoT) |
| [context-kit/_archive/templates/](./context-kit/_archive/templates/) | Archived legacy templates (unused) |
| [ai-assisted-development-guide.md](./ai-assisted-development-guide.md) | Team usage guide |
| [examples/](./examples/) | Org-specific reference (optional) |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Versioning policy + how to add/change a template pack |
| [CHANGELOG.md](./CHANGELOG.md) | Kit version history |

---

## Workflows

1. **Scaffold** → detect + draft files  
2. **Bootstrap prompt** → AI enriches from **your** reference repo  
3. **`/update-context`** → lasting convention changes  

See [context-kit/README.md](./context-kit/README.md).
