# Integration transport (REST vs MCP)

Configured once on your machine by:

```powershell
node context-kit/scripts/setup-integrations.mjs --all --interactive --verify
```

(from the ai-context-kit repo), or the same script path your team documents.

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

Bitbucket **Server/DC** is always **REST** for PRs (`run-create-pr.mjs`). Server Jira/Confluence use REST scripts; Cloud can use MCP when enabled.

## REST scripts (scaffolded repos)

After `load-integrations.ps1`:

| Need | Command |
|------|---------|
| Jira issue | `node .cursor/scripts/fetch-jira-issue.mjs KEY [--comments]` |
| Confluence page | `node .cursor/scripts/fetch-confluence-page.mjs <url or pageId>` |
| Bitbucket PR comments | `node .cursor/scripts/fetch-bitbucket-pr.mjs <prId>` |

Read `JIRA_TRANSPORT` / `CONFLUENCE_TRANSPORT` / `BITBUCKET_TRANSPORT` from the loaded env before choosing MCP vs REST.

## Slash commands

| Command | Jira / Confluence | Bitbucket |
|---------|-------------------|-----------|
| `/analyze-ticket` | REST or MCP per transport; paste still skips fetch | Not used |
| `/cross-repo-ticket`, `/create-sdr` | Same as analyze-ticket | Not used |
| `/create-pr` | — | Always REST (`run-create-pr.mjs`) |
| `/address-review` | — | REST (`fetch-bitbucket-pr.mjs`) or MCP per `BITBUCKET_TRANSPORT` |

Do not commit tokens or `mcp.json` into the product repo.
