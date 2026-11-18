---
description: Help —
---

# Help — {{REPO_NAME}}

Bare `/help` does not call the model. Copy `node .cursor/scripts/run-help.mjs`, or reply `/help yes` and the hook runs that script. `/help address` is the only path that starts the agent.

Read-only. Lists available slash commands or explains one. No gate, no state change, no follow-up command.

Follow this command file. Open [`docs/command-rules.md`](../../docs/command-rules.md) only if a rule here is unclear.

## Input

| Input | Output |
|---|---|
| `/help` | Grouped table of all commands (≤ 20 lines) |
| `/help <command>` | Purpose · when to use · when NOT to use · 1 example · link to full `.md` |
| `/help flow` | Next-step chain from `command-rules.md` |

## Turn 1 — Output (only one turn, no stop)

### `/help` (no arg) — print exactly this

```
Ticket flow (mandatory):
  /analyze-ticket   Read Jira, plan changes (no code)
  /analyze-repo     No Jira. Stack, tabs, deps, compare open folders
  /generate-code    Apply previewed changes
  /quality-gate     Lint / test / build
  /code-review      DoD check vs diff
  /commit           Draft + create a Conventional Commit
  /push-code        Push feature branch (no merge)
  /create-pr        Open Bitbucket PR (no merge)

Kit management:
  /setup-context    List child repos + print install command
  /sync-context     Refresh one repo
  /sync-context-all Refresh all repos that already have kit

Fixes / undo:
  /refine-analysis    Correct wrong plan
  /rollback-last      Undo last /generate-code
  /address-review     Handle PR reviewer comments
  /update-context     Add lasting repo rule

Cross-repo & reports:
  /create-sdr         Solution Design Record (linked codebases)
  /cross-repo-ticket  One ticket, 2+ repos
  /final-report       Shareable ticket summary

Tests (only if this repo has the runner):
  /generate-unit-tests
  /generate-integration-tests
  /generate-e2e-tests
  /verify-ui          Live browser check (bounded to 3 fix cycles)

Type /help <command> for details · /help flow for the chain.
```

### `/help <command>` — print exactly this shape

| Field | Value |
|---|---|
| Purpose | one line |
| Use when | one line |
| Do NOT use when | one line |
| Example | `/<command> <args>` |
| Full doc | `.claude/commands/<command>.md` |

Read the target file from `.claude/commands/<command>.md` to pull the real purpose — do not invent.

### `/help flow` — print the Next-step chain

Copy the table from `docs/command-rules.md` → **Next-step chain (suggest one)**. No changes.

## Do not

- Run any other command afterward.
- Suggest a "Next:" line — this is a read-only lookup.
- Print more than 25 lines total.
- Invent commands that are not in `.claude/commands/`.
