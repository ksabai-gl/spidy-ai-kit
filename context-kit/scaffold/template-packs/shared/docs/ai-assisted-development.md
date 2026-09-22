# AI-Assisted Development — {{REPO_NAME}}

Reference: **{{REFERENCE_REPO}}** · Full guide: `ai-kit/ai-assisted-development-guide.md`

Every slash command: [command-rules.md](./command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply.

**Copilot:** use [`.github/prompts/`](../.github/prompts/) — full prompt bodies matching Cursor command names. Repo rules: [`.github/copilot-instructions.md`](../.github/copilot-instructions.md) + [`.github/instructions/`](../.github/instructions/).

## Quick start

1. `/analyze-ticket` + Jira · `/analyze-repo` if no ticket (stack / component / deps)
2. `/create-sdr` when architecture / new capability needs a Solution Design Record ([template](./architecture/sdr.template.md))
3. Scope wrong? Stay on `/analyze-ticket` and rewrite the plan
4. `/generate-code`
5. [Validation gate](./testing/validation-gate.md)
6. `/generate-unit-tests` then `/generate-integration-tests` · {{GENERATE_E2E_COMMAND}}
7. `/code-review` (ticket files vs base)
8. `/final-report` (includes review findings) → `/create-pr` → **{{PR_BASE}}**

## Testing

[testing.md](./testing.md)
