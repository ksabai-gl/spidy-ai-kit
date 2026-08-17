# Analyze ticket — {{REPO_NAME}}

Analyze the Jira ticket pasted below. Developer runs `/analyze-ticket` with Jira details only.

Ground everything in [`AGENTS.md`](../../AGENTS.md) and relevant `src/**/AGENTS.md`.

**Follow** [`.github/prompts/analyze-ticket.prompt.md`](../../.github/prompts/analyze-ticket.prompt.md).

## Rules

- No code, no file edits — spec + plan only.
- Mark guesses `[INFERRED — CONFIRM]`.
- **Mandatory Scope contract** — IN / OUT / LIMITED / IRRELEVANT.
- If scope is wrong after v1, use **`/refine-analysis`** — do not restart from scratch.

## Focus for {{REPO_NAME}}

<!-- List 4–8 key areas specific to this repo -->
- Public components: `{{ComponentA}}`, `{{ComponentB}}`, …
- `src/api/` — {{API areas}}
- `src/components/` — {{internal UI areas}}
- i18n: `{{namespaces}}`
- Storybook + MSW; tests via `'test-utils'`

End with P0 questions and readiness before coding.

## Jira ticket details

<!-- Paste Jira ticket below. -->
