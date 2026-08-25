# Analyze ticket — {{REPO_NAME}}

Analyze the Jira ticket pasted below. Developer runs `/analyze-ticket` with the Jira key (MCP fetch) or pasted issue.

Ground everything in [`AGENTS.md`](../../AGENTS.md) and relevant `src/**/AGENTS.md`.

**Follow** [`.cursor/commands/analyze-ticket.md`](../../.cursor/commands/analyze-ticket.md) (two turns). Copilot: [`.github/prompts/analyze-ticket.prompt.md`](../../.github/prompts/analyze-ticket.prompt.md).

## Rules

- **Turn 1:** reading only (Jira + linked Confluence, else search from Jira text). **Stop.** Ask URL / paste / PDF only if search fails.
- **Turn 2:** after yes — spec + Scope contract + plan. No code, no file edits.
- Mark guesses `[INFERRED — CONFIRM]`.
- **Mandatory Scope contract in Turn 2** — IN / OUT / LIMITED / IRRELEVANT.
- If the **plan** is wrong after Turn 2, use **`/refine-analysis`**. Corrections before the plan stay on Turn 1.

## Focus for {{REPO_NAME}}

<!-- List 4–8 key areas specific to this repo -->
- Public components: `{{ComponentA}}`, `{{ComponentB}}`, …
- `src/api/` — {{API areas}}
- `src/components/` — {{internal UI areas}}
- i18n: `{{namespaces}}`
- Storybook + MSW; tests via `'test-utils'`

Turn 2 ends with P0 questions and readiness before coding.

## Jira ticket details

<!-- Paste Jira key or ticket below. -->
