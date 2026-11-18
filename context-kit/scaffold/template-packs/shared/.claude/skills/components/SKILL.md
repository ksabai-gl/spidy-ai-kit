---
name: components
description: Use when editing UI components under src/components.
---

# Components — {{REPO_NAME}}

Follow root `AGENTS.md`.

- Respect the existing public and internal export boundaries.
- i18n: `useTranslation(['{{I18N_NAMESPACE}}'])`. No hard-coded UI strings.
- Tests import from **{{TEST_IMPORT}}**.
- Ticket work uses `/analyze-ticket`, then `/generate-code`, in `.claude/commands/`.
