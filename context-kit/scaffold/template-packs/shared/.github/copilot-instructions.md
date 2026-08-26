# Copilot instructions — {{REPO_NAME}}

Mirror of root [`AGENTS.md`](../AGENTS.md). Update **AGENTS.md first**, then this file.

**{{REPO_TYPE}}** — React {{REACT_VERSION}}, TypeScript. Package manager: **{{PACKAGE_MANAGER}}**.

## Commands

| Task | Command |
|------|---------|
| Unit tests | `{{UNIT_TEST_CMD}}` |
| E2e | `{{E2E_TEST_CMD}}` |

Agent prompts: [`.github/prompts/`](prompts/). Same set as Cursor / Claude: analyze-ticket, cross-repo-ticket, refine-analysis, update-context, generate-code, generate-unit-tests, generate-integration-tests, quality-gate, final-report, code-review, create-pr, address-review.

## Non-negotiables

- Tests: import from **{{TEST_IMPORT}}**
- i18n: `useTranslation(['{{I18N_NAMESPACE}}'])` — no hard-coded UI strings
- Quality gate: `/quality-gate` (this repo’s lint / test / build; format only if that script exists). **Stop** if fail; fix after yes **or** continue despite fail only on explicit waive. Sonar is CI, not a local `sonar-scanner` unless `package.json` has it. `/code-review` is separate.
- {{ROUTER_NOTE}}

## AI commands — analyze first

1. Read **this** repo first (`package.json`, folders, `AGENTS.md`).
2. Do **not** invent files, tools, or tests that are not here.
3. Do **not** say **N/A** until you searched and can cite evidence.
4. Do **not** suggest extra slash commands unless they apply here **and** this ticket.
5. If nothing relevant: say what you checked + ask — do not hallucinate.
6. **Test commands do not change production code.** Keep failing tests in the report; developers own the product fix.
7. **Human approval before create / edit.** Propose in chat, **stop**, wait for **yes / apply / go**. Reviewer comments can be wrong.
8. **Git / scaffold:** do not commit, push, or `--overwrite-agents` unless the user asked. Before push or PR: fetch, pull, merge latest base; stop on conflicts.
