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

- Start a new chat after the plan is saved — `/ticket ATS-123 continue` picks up from the files.
- Never ask the chat to lint, test, commit, or open the PR. Use `/check` and `/ship`.
- Use your strongest approved model for planning; scripts need none.
- Wrong plan? Say so in one line before any code exists.

## Which tool

| Tool | Agents |
|---|---|
| Claude Code (CLI or VS Code / JetBrains extension) | `.claude/agents/` — ask "Which subagents are available in this project?" |
| Cursor | `.cursor/agents/` (versions with sub-agents) |
| Copilot in VS Code | `.github/agents/` custom agents |

A tool without sub-agents runs the same steps in the chat.
