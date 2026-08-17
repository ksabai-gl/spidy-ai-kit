# Update context — {{REPO_NAME}}

Update **AI context files** when a **lasting repo convention** changes — not for one-ticket scope fixes.

For ticket corrections use **`/refine-analysis`** instead.

**Follow** [`ai-context-kit/context-kit/prompts/update-existing-context.md`](../../../ai-context-kit/context-kit/prompts/update-existing-context.md).

## Rules

- Update **`AGENTS.md` first**, then Copilot mirrors and commands.
- Minimal diff — only affected files.
- Output a changelog table: File | Change.
- Do not run full bulk agent-skills generator unless explicitly asked.

## What changed

<!-- Describe the lasting convention change -->
