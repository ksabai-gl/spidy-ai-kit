---
name: ticket
description: Use when the user pastes a ticket headline and description, a Jira key, or asks to plan or change code for a ticket. Do not use for a general question.
---

# Ticket — {{REPO_NAME}}

Claude Code CLI and the Claude Code IDE extension both use this skill. The slash commands are in `.claude/commands/`. Do not open `.cursor/` or `.github/prompts/`.

- A pasted headline and description is the ticket. Do not call Jira, Confluence, or MCP.
- A key or URL alone: fetch that issue only. If the description is empty, read Steps to Reproduce and the comments once.
- Search this repo. Stop at 5 source matches. Open only the matching lines. Do not open `docs/` or other markdown unless the ticket names that file.
- One question, then stop, only if a wrong choice would change behaviour, an API, data, permissions, or security.
- Plan in the same reply when there is no question. If the opened file already does the work, say `already done`.
- Do not edit until `/generate-code` and the user says yes. Then read those lines once.
- Whole ticket (plan → code → tests) → follow `.claude/commands/ticket.md`. Testing only → `.claude/commands/qa.md`. Say which one in one line first.
