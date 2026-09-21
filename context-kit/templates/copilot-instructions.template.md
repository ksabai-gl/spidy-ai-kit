# Copilot instructions — {{REPO_NAME}}

<!-- Mirror root AGENTS.md. Keep in sync when AGENTS.md changes. -->

> Copilot prompts under [`.github/prompts/`](prompts/) are **full procedures** with the **same names** as Cursor commands (e.g. `analyze-ticket.prompt.md` ↔ `.cursor/commands/analyze-ticket.md`). Do not ship stub prompts that only say "Follow `.cursor/commands/...`".

This repository is an iCIMS {{DC library | SPA}}.

## Stack

<!-- Versions from package.json -->

## Structure

<!-- Same table as AGENTS.md code structure -->

## Non-negotiables

<!-- Same bullets as AGENTS.md — tests, i18n, exports, etc. -->

## How to run commands in Copilot

Open Chat/Agent and run the matching file in `.github/prompts/` (YAML frontmatter + full body). Follow Turn 1 / Turn 2 and Preview → stop → yes the same as Cursor.

## Path-specific rules

See [`.github/instructions/`](instructions/) for scoped guidance:

- `api.instructions.md` — `src/api/`
- `components.instructions.md` — `src/components/`
- `hooks.instructions.md` — `src/hooks/`
- `stories.instructions.md` — `src/stories/`
- `tests.instructions.md` — `**/*.{test,spec}.*`

## Skills

On-demand only: org-specific skills (query patterns, i18n, verify-ui) — see ai-kit/examples/.

## Canonical source

Update [`AGENTS.md`](../AGENTS.md) first, then this file.
