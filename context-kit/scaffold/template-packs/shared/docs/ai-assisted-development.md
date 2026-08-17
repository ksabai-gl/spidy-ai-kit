# AI-Assisted Development — {{REPO_NAME}}

Reference: **{{REFERENCE_REPO}}** · Full guide: `ai-context-kit/ai-assisted-development-guide.md`

Every slash command: [command-rules.md](./command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply.

## Quick start

1. `/analyze-ticket` + Jira
2. `/refine-analysis` if scope wrong
3. `/generate-code`
4. [Validation gate](./testing/validation-gate.md)
5. `/generate-unit-tests` then `/generate-integration-tests` · {{GENERATE_E2E_COMMAND}}
6. `/code-review` (ticket files vs base)
7. `/final-report` (includes review findings) → `/create-pr` → **{{PR_BASE}}**

## Testing

[testing.md](./testing.md)
