---
applyTo: "**/*.{test,spec}.{ts,tsx,js,jsx}"
---

# Tests — {{REPO_NAME}}

Follow root [`AGENTS.md`](../../AGENTS.md), [docs/testing.md](../../docs/testing.md), and any `src/test-utils/AGENTS.md`.

- Import from **{{TEST_IMPORT}}** — [CONFIRM mocking rules].
- Test commands do **not** patch production `src/` to go green; keep real failures in the report.
- Use the matching prompt: `generate-unit-tests`, `generate-integration-tests`, or `generate-e2e-tests` under `.github/prompts/`.
- Playwright + TypeScript screen specs use `generate-ui-tests`. API tests use `generate-api-tests`. A critical path in the shared regression repo uses `generate-regression`. Do not load those prompts for a unit or component test.
