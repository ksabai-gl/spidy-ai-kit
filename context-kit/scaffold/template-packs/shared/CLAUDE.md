# CLAUDE.md

@AGENTS.md

Setup for **Claude Code CLI** (`claude` in the terminal) and the **Claude Code extension** in the IDE. Both read this file.

| File | What it is |
|---|---|
| `CLAUDE.md` | These rules. `@AGENTS.md` is included. |
| `.claude/settings.json` | Hooks for both the CLI and the IDE extension. |
| `.claude/commands/` | Slash commands. This is the procedure. |
| `.claude/skills/` | Loaded only when the task matches, same role as Cursor rules and Copilot instructions. |

Do not open `.cursor/` or `.github/prompts/`. Do not open `docs/` or other markdown unless the ticket names that file.

A pasted headline and description is the ticket. Use the `ticket` skill, or `/analyze-ticket`.
