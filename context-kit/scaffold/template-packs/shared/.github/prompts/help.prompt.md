---
mode: 'agent'
description: List available slash commands or explain one. Read-only. No gate.
---
# Help - {{REPO_NAME}}

`/kit-help` is the same as `/help` - use it in Claude Code, where the built-in `/help` takes that name. Bare `/help` does not call the model. Copy `node .cursor/scripts/run-help.mjs`, or reply `/help yes` and the hook runs that script. `/help address` is the only path that starts the agent.

Read-only. Lists available slash commands or explains one. No gate, no state change, no follow-up command.

Follow this command file. Open [`docs/command-rules.md`](../../docs/command-rules.md) only if a rule here is unclear.

## Input

| Input | Output |
|---|---|
| `/help` | Grouped table of all commands (≤ 20 lines) |
| `/help <command>` | Purpose · when to use · when NOT to use · 1 example · link to full `.md` |
| `/help advanced` | The step commands the agents use (`/analyze-ticket` … `/commit`) |
| `/help flow` | Next-step chain from `command-rules.md` |

## Turn 1 - Output (only one turn, no stop)

### `/help` (no arg) - print exactly this

```
Daily (agent mode):
  /ticket   Plan -> code -> tests, a yes before every write
  /check    Gate -> review -> report (script, no model)
  /ship     Commit -> push -> PR (script, never merges)
  /help     This list (Claude Code: /kit-help - its built-in /help takes the name)
  Plain words work too: "work on ATS-123", "only API tests", "raise the PR".

QA:
  /qa <KEY> [unit|integration|e2e|ui|api|regression|cd|all]
  /qa affected · /qa cd · /qa report   (scripts, no model)

Setup:
  /setup    integrations · context · sync · sync-all

Leads:
  /cross-repo-ticket  One ticket, 2+ repos
  /create-sdr         Solution Design Record
  /update-context     Add a lasting repo rule

Advanced: /help advanced - the step commands the agents use
  (/analyze-ticket, /generate-code, /generate-*-tests, /quality-gate, /code-review, /final-report, /commit).
Type /help <command> for details · /help flow for the chain.
```

### `/help <command>` - print exactly this shape

| Field | Value |
|---|---|
| Purpose | one line |
| Use when | one line |
| Do NOT use when | one line |
| Example | `/<command> <args>` |
| Full doc | `.github/prompts/<command>.prompt.md` |

Read the target file from `.github/prompts/<command>.prompt.md` to pull the real purpose - do not invent.

### `/help flow` - print the Next-step chain

Copy the table from `docs/command-rules.md` -> **Next-step chain (suggest one)**. No changes.

## Do not

- Run any other command afterward.
- Suggest a "Next:" line - this is a read-only lookup.
- Print more than 25 lines total.
- Invent commands that are not in `.github/prompts/`.
