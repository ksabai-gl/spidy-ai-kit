# iCIMS — optional reference (examples only)

Use when onboarding **iCIMS** repos. Not required for other organizations.

## Reference repos (add one to Cursor workspace when bootstrapping)

| Repo | Type | Use when |
|------|------|----------|
| `job-dc` | Component library (DC) | Default DC pattern, Storybook, Vitest |
| `ai-assisted-search-dc` | Component library | DC + filters / DataGrid |
| `prime-activation-spa` | SPA | TanStack Router + Playwright + validation gate |

## Skills (optional — not required for context setup)

Install only what the repo uses:

```powershell
# If internal registry times out, add: npx --registry=https://registry.npmjs.org/
npx skills add ssh://git@bb.icimslabs.net:7999/ign/icims-agent-skills.git `
  -s tanstack-query-best-practices -s icims-i18n-translations -s verify-ui `
  --agent cursor -y
```

| Skill | When |
|-------|------|
| `verify-ui` | UI browser checks |
| `tanstack-query-best-practices` | TanStack Query in `src/api/` |
| `icims-i18n-translations` | i18n namespaces |

Do **not** commit nested `icims-agent-skills/` inside project repos.

## Bitbucket

- Host: `https://bb.icimslabs.net` — set `BITBUCKET_HOST=https://bb.icimslabs.net` before `/create-pr yes` if the scaffold did not fill it from `git remote`
- SSH port **7999** for `bb.icimslabs.net`
- PR base: `master` (DC libs) or `develop` (SPAs) — confirm per repo

## Confluence SDR

- Example page: https://confluence.icimslabs.net/pages/viewpage.action?pageId=391101008
- Test strategy name: iCIMS Test Strategy

## Full generator (avoid as default)

Do not use full `sync-domain-component-agent-config` / bulk icims-agent-skills sync — use **ai-kit** thin scaffold instead.
