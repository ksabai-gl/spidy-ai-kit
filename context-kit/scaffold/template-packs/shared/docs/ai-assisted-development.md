# AI-Assisted Development â€” {{REPO_NAME}}

Reference: **{{REFERENCE_REPO}}** Â· Full guide: `ai-context-kit/ai-assisted-development-guide.md`

Every slash command: [command-rules.md](./command-rules.md) â€” analyze this repo first; do not invent files; do not N/A without evidence; do not recommend extra commands unless they apply. **Human approval before create / edit.** If info is missing, ask and stop. Ask permission before `/update-context`; then follow the new context.

## Quick start

1. `/analyze-ticket` + Jira (Turn 1 reading â†’ **stop** â†’ Turn 2 plan after yes)
2. Other-repo leftover â†’ `/cross-repo-ticket` (all involved folders open; same two turns)
3. `/refine-analysis` if scope wrong
4. `/generate-code` **in the owning repo**
5. [Validation gate](./testing/validation-gate.md)
6. `/generate-unit-tests` then `/generate-integration-tests` Â· {{GENERATE_E2E_COMMAND}}
7. `/quality-gate` (live `{{MANIFEST_FILE}}`; **stop** if fail; fix after yes **or** explicit continue-despite-fail) then `/code-review` (ticket files vs base)
8. `/final-report` (includes review findings) â†’ `/push-code` â†’ `/create-pr` (feature branch â†’ **{{PR_BASE}}**, does **not** merge)  
9. Reviewer comments â†’ `/address-review` (analyze first, stop until you approve; re-run after push)

## Testing

[testing.md](./testing.md)
