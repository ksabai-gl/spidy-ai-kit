# AI Kit v2 — quick start

Five commands cover daily work. Every write waits for **yes**. Nothing merges itself.

## Once per machine

| Step | Do |
|---|---|
| 1 | Node.js 18+ on PATH, Git push access, VPN if Jira is internal |
| 2 | In any repo that has the kit: `/setup integrations yes` — Jira, Confluence, GitHub or Bitbucket tokens go to `~/.ai-kit/` |

## Once per repo

| Step | Do |
|---|---|
| 1 | First repo: `node <kit>\context-kit\scaffold\scaffold-ai-context.mjs --repo <repo> --apply` · more repos: `/setup context yes` |
| 2 | Fill every `[CONFIRM]` line in `AGENTS.md` and `docs/testing/qa-context.md` (UI suite, API tests, regression repo — or N/A) |
| 3 | A lead commits the context files on their own (not inside a ticket PR) |

## Every ticket

| Who | Type | What happens |
|---|---|---|
| Dev | `/ticket ATS-123` (or paste the headline + description, or just say "work on ATS-123") | plan → **yes** → code preview → **yes** → test preview → **yes** → tests run |
| Dev | `/check` → `/check yes` | gate → review score (target 85) → report PDF. Script, no model |
| Dev | `/ship` → `/ship yes` | commit → push → PR on GitHub or Bitbucket. Never merges |
| QA | `/qa ATS-123 api` (or `unit`, `integration`, `e2e`, `ui`, `regression`, `cd`, `all`) | scope + cases → **yes** → tests → run → `/qa report yes` |
| QA | `/qa affected` · `/qa cd` · `/qa cd <test-env-url> yes` | scripts: existing tests the change affects · post-deploy suites |

Lost? `/help`. Step commands: `/help advanced`.

## Tips that save tokens and rework

- **New chat per ticket**, and again after the plan is saved — `/ticket ATS-123 continue` picks up from the files. Every model turn re-sends the whole chat.
- **Scripts by slash command or exact phrase** (`/check yes`, `/ship yes`, "check my changes"): the hook answers with 0 tokens. Never ask the chat to lint, test, commit, or open the PR.
- **Keep hooks on**: Copilot → turn on agent hooks (Preview); Claude Code → trust the folder.
- **Pick `rest`, not MCP**, in `/setup integrations` — each MCP server sends its tool list on every prompt.
- **Small ticket (≤ 3 files)?** Reply `yes all` at the plan stop.
- Close unrelated editor tabs; do not attach whole folders. Claude Code: `/compact` when a chat gets long.
- Do not edit `AGENTS.md` mid-day — a stable prompt start gets cheaper cache hits.
- **Model per step** (approved models only): strongest for `planner` and `/qa fix` analysis; a medium model for `coder` and the testers (Cursor agents use `model: inherit` — set it there); none for scripts.
- **Fill every `[CONFIRM]`** in `AGENTS.md` and `docs/testing/qa-context.md` (N/A where a layer does not exist) and keep both short — agents stop searching for facts that should be written down.
- **Generated folders stay out of AI context:** the kit adds `.cursorignore` (Cursor) and `Read` denies in `.claude/settings.json` (Claude Code) for `node_modules`, `dist`, `coverage`, `playwright-report`. Copilot: ask an admin for GitHub content exclusion on the same folders. `test-results/` stays readable for `/qa fix`.
- **Name the exact test or file**, run `/qa triage` instead of pasting long logs, fix a group rather than test by test, and paste only the ticket's headline and acceptance criteria.
- Open one repo per workspace; turn off MCP servers and extensions you do not use.
- Wrong plan? Say so in one line before any code exists.
- See where tokens go: `/final-report`, or `node .cursor/hooks/token-usage-summarize.mjs`.

## Which tool

| Tool | Agents |
|---|---|
| Claude Code (CLI or VS Code / JetBrains extension) | `.claude/agents/` — ask "Which subagents are available in this project?" |
| Cursor | `.cursor/agents/` (versions with sub-agents) |
| Copilot in VS Code | `.github/agents/` custom agents |

A tool without sub-agents runs the same steps in the chat.
