# Integration transport (REST vs MCP)

## Run from **this product repo** (after kit install)

```powershell
cd C:\path\to\your-app-repo
node tools/ai-kit/setup-integrations.mjs --all --interactive --verify
node tools/ai-kit/setup-integrations.mjs --verify
```

Slash command: **`/setup-integrations`** (see `.cursor/commands/setup-integrations.md`).

### Do not use (MODULE_NOT_FOUND)

```powershell
node context-kit/scripts/setup-integrations.mjs --verify
```

There is **no** `context-kit/` folder inside product repos. That path is only valid inside the **ai-kit** clone (`C:\aiCk\context-kit\scripts\...`).

Credentials always go to **`~/.ai-kit/`** on your machine, not into git.

## What gets written

| File | Purpose |
|------|---------|
| `~/.ai-kit/integrations.env` | PATs + `JIRA_TRANSPORT`, `CONFLUENCE_TRANSPORT`, `BITBUCKET_TRANSPORT`, `GITHUB_TRANSPORT` |
| `~/.ai-kit/integrations.config.json` | Same transport choices (no secrets) |
| `~/.cursor/mcp.json` | Atlassian / GitHub MCP **only** when transport is `mcp` or `both` |

Load env in each terminal (or restart Cursor after MCP changes):

```powershell
. $HOME\.ai-kit\load-integrations.ps1
```

## Transport values

| Value | Meaning |
|-------|---------|
| `rest` | Run kit **terminal scripts** only (lower LLM tokens) |
| `mcp` | Use **Cursor MCP** tools only |
| `both` | **REST first**; if the script fails or returns nothing useful, use MCP |

GitHub is the pull request host when `origin` is GitHub. `/commit pr` calls `run-create-pr.mjs` with `GITHUB_TOKEN`. Bitbucket **Server/DC** stays **REST** when `origin` is Bitbucket (`BITBUCKET_TOKEN`). Server Jira/Confluence use REST scripts; Cloud can use MCP when enabled.

## REST scripts (scaffolded repos)

After `load-integrations.ps1`:

| Need | Command |
|------|---------|
| Jira issue | `node tools/ai-kit/fetch-jira-issue.mjs KEY [--comments]` |
| Confluence page | `node tools/ai-kit/fetch-confluence-page.mjs <url or pageId>` |
| GitHub pull request | `node .cursor/scripts/run-create-pr.mjs` (`GITHUB_TOKEN`) |
| Bitbucket PR comments | `node tools/ai-kit/fetch-bitbucket-pr.mjs <prId>` |

Legacy: `.cursor/scripts/*.mjs` wrappers forward to the same `tools/ai-kit/` scripts.

Read `JIRA_TRANSPORT` / `CONFLUENCE_TRANSPORT` / `BITBUCKET_TRANSPORT` from the loaded env before choosing MCP vs REST.

## Slash commands

| Command | Jira / Confluence | GitHub / Bitbucket |
|---------|-------------------|---------------------|
| `/analyze-ticket` | REST or MCP per transport; paste still skips fetch | Not used |
| `/cross-repo-ticket`, `/create-sdr` | Same as analyze-ticket | Not used |
| `/commit pr` | — | GitHub when origin is GitHub (`GITHUB_TOKEN`). Bitbucket when origin is Bitbucket (`BITBUCKET_TOKEN`). |

Do not commit tokens or `mcp.json` into the product repo.
