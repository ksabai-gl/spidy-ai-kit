# Setup context — {{REPO_NAME}}

Install or update AI context files (`AGENTS.md`, `.github/prompts/`, `.cursor/commands/`, `.claude/commands/`, `docs/command-rules.md`, `skills-lock.json`) so slash commands work in this repo.

**Follow** [`.cursor/commands/setup-context.md`](../../.cursor/commands/setup-context.md) and [`docs/command-rules.md`](../../docs/command-rules.md) → **Slash command discipline**. Copilot: [`.github/prompts/setup-context.prompt.md`](../../.github/prompts/setup-context.prompt.md).

## Rules

- **Never hardcode** the ai-kit location. Resolve via env var → `.ai-kit.json` → sibling scan → ask.
- **Preview first.** Print **Will apply** + **Will skip** tables and the exact scaffold command. Stop for `yes`.
- **Never overwrite** `AGENTS.md` / `CLAUDE.md` / `copilot-instructions.md` without explicit user opt-in (`--overwrite-agents`).
- After apply, **offer** to re-run the original `/command` that triggered this — do not auto-run.
- If the user has no repo path, use workspace root or current folder. Do not guess a sibling.

## Focus for {{REPO_NAME}}

- Standard command set: `analyze-ticket`, `analyze-repo`, `create-sdr`, `generate-code`, `code-review`, `refine-analysis`, `cross-repo-ticket`, `update-context`, `setup-context`, `create-pr`, `push-code`, `quality-gate`.
- **Copilot parity:** `.github/prompts/<name>.prompt.md` must be a **full** procedure (same as `.cursor/commands/<name>.md`), plus `.github/copilot-instructions.md` and `.github/instructions/`. No `*-generator.prompt.md` leftovers.
- Shared rules live in `docs/command-rules.md` (kit-owned). Repo-local overrides go in `AGENTS.md`.

## Input

<!-- Paste `/setup-context [<repo-path>]` below. Empty = current repo. -->
