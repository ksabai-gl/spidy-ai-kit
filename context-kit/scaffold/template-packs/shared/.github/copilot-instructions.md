# Copilot instructions â€” {{REPO_NAME}}

Mirror of root [`AGENTS.md`](../AGENTS.md). Update **AGENTS.md first**, then this file.

**{{REPO_TYPE}}** â€” React {{REACT_VERSION}}, TypeScript. Package manager: **{{PACKAGE_MANAGER}}**.

## Commands

| Task | Command |
|------|---------|
| Unit tests | `{{UNIT_TEST_CMD}}` |
| E2e | `{{E2E_TEST_CMD}}` |

Agent prompts: [`.github/prompts/`](prompts/). Same set as Cursor / Claude: analyze-ticket, create-sdr, cross-repo-ticket, refine-analysis, update-context, generate-code, generate-unit-tests, generate-integration-tests, quality-gate, final-report, code-review, push-code, create-pr, address-review.

## Non-negotiables

- Tests: import from **{{TEST_IMPORT}}**
- i18n: `useTranslation(['{{I18N_NAMESPACE}}'])` â€” no hard-coded UI strings
- Quality gate: `/quality-gate` (this repoâ€™s lint / test / build; format only if that script exists; dependency advisories high/critical, **60s max**). **Stop** if fail; fix after yes **or** continue despite fail only on explicit waive. Audit timeout = skipped. Sonar / Veracode are CI, not a local scanner unless `{{MANIFEST_FILE}}` has it. `/code-review` is separate.
- {{ROUTER_NOTE}}

## AI commands â€” analyze first

1. Read **this** repo first (`{{MANIFEST_FILE}}`, folders, `AGENTS.md`).
2. Do **not** invent files, tools, or tests that are not here.
3. Do **not** say **N/A** until you searched and can cite evidence.
4. Do **not** suggest extra slash commands unless they apply here **and** this ticket.
5. If nothing relevant: say what you checked + ask â€” do not hallucinate.
6. **Test commands do not change production code.** Keep failing tests in the report; developers own the product fix.
7. **Preview â†’ stop â†’ yes â†’ then apply.** Print will-apply vs will-ignore, **stop**, wait for **yes / apply / go**. Reviewer comments can be wrong. User may change the list **now**.
8. **Git / scaffold:** do not commit, push, or `--overwrite-agents` unless the user asked. `/push-code` analyzes files then pushes this feature branch (no unasked `.md`/kit; no merge of `{{PR_BASE}}`). `/create-pr` opens the Bitbucket PR (does not merge).
9. **Not enough info â†’ ask and stop.** No redundant files. Re-read `AGENTS.md` every command. Ask permission before `/update-context`; after yes, follow the new context.
10. **Crisp chat.** Tables and bullets only. Exact plan / preview / result. No extra paragraphs or recap of these rules.
