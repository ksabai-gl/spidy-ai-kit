# AI kit — integrations (IDE-neutral)

PAT setup and REST fetch scripts for **Cursor, VS Code / Copilot, and Claude Code**.

Credentials live on your machine: `~/.ai-kit/integrations.env` (never commit).

```powershell
# From repo root
node tools/ai-kit/setup-integrations.mjs --all --interactive --verify
node tools/ai-kit/setup-integrations.mjs --verify

. $HOME\.ai-kit\load-integrations.ps1
node tools/ai-kit/fetch-jira-issue.mjs PROJ-123
```

`.cursor/scripts/*.mjs` wrappers forward here for Cursor hooks — prefer **`tools/ai-kit/`** in docs and terminals.
