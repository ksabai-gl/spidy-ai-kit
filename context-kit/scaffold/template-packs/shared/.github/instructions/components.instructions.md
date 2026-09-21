---
applyTo: "src/components/**"
---

# Components — {{REPO_NAME}}

Follow root [`AGENTS.md`](../../AGENTS.md) and any `src/components/AGENTS.md`.

- Public vs internal components: respect existing export boundaries.
- i18n: `useTranslation(['{{I18N_NAMESPACE}}'])` — no hard-coded UI strings.
- Tests: import from **{{TEST_IMPORT}}**.
- Slash commands: `.github/prompts/*.prompt.md` (full Cursor-parity procedures).
