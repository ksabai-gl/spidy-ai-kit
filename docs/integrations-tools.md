# AI kit — integrations (IDE-neutral)

PAT setup and REST fetch scripts for **Cursor, VS Code / Copilot, and Claude Code**.

Credentials live on your machine: `~/.ai-kit/integrations.env` (never commit).

```powershell
# From repo root
node <ai-kit>/scripts/setup-integrations.mjs --all --interactive --verify
node <ai-kit>/scripts/setup-integrations.mjs --verify

. $HOME\.ai-kit\load-integrations.ps1
node <ai-kit>/scripts/fetch-jira-issue.mjs PROJ-123
```

