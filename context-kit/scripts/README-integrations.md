# Setup integrations (Jira / Confluence / Bitbucket / GitHub)

One interactive script stores **PATs on your machine** and records **REST vs MCP** per service. Slash commands follow that config.

```powershell
cd C:\aiCk
node context-kit/scripts/setup-integrations.mjs --all --interactive --verify
```

## Interactive flow

1. **Transport** for each service: `rest` | `mcp` | `both` (`both` = REST first in commands, MCP fallback).
2. **Hosts + PATs** for Bitbucket, Jira, Confluence, GitHub (blank = keep existing).
3. Writes config, env, MCP (when transport includes MCP), optional `gh` auth, REST verify.

## What it writes

| Output | Contents |
|--------|----------|
| `~/.ai-kit/integrations.config.json` | Transport per service (no secrets) |
| `~/.ai-kit/integrations.env` | PATs + `JIRA_TRANSPORT`, `CONFLUENCE_TRANSPORT`, `BITBUCKET_TRANSPORT`, `GITHUB_TRANSPORT` |
| `~/.ai-kit/load-integrations.ps1` / `.sh` | Dot-source to load env in a shell |
| `~/.cursor/mcp.json` | Atlassian Rovo + GitHub MCP **only** when transport is `mcp` or `both` |

Default without flags: `--api --mcp` (MCP entries respect saved transport).

## Atlassian MCP vs your stack

| Jira / Confluence host | MCP (Rovo) | What `both` / Enter default does |
|------------------------|------------|----------------------------------|
| `*.atlassian.net` (Cloud) | Yes, if email + API token | REST first, MCP fallback |
| `jira.icims.net`, `confluence.*` (Server/DC) | **No** | Transport saved as **`rest`** — use `fetch-jira-issue.mjs` / `fetch-confluence-page.mjs` |

Pressing Enter on **`both`** does not enable MCP on Server/DC; verify **200 OK** on REST is the expected success.

## Command routing

| Service | REST (scripts) | MCP |
|---------|----------------|-----|
| Jira | `tools/ai-kit/fetch-jira-issue.mjs` in product repos; `context-kit/scripts/` in ai-kit clone | Atlassian Rovo |
| Confluence | `fetch-confluence-page.mjs` | Atlassian Rovo |
| Bitbucket Server | `run-create-pr.mjs`, `fetch-bitbucket-pr.mjs` | Not available — forced `rest` |
| GitHub | env / `gh` | GitHub MCP when transport allows |

Scaffolded repos: [integrations-transport.md](../scaffold/template-packs/shared/docs/integrations-transport.md).

## Example (non-interactive)

```powershell
node context-kit/scripts/setup-integrations.mjs --all --verify `
  --jira-transport both --confluence-transport both --bitbucket-transport rest --github-transport both `
  --bitbucket-host https://bb.example.net `
  --bitbucket-token $env:BITBUCKET_TOKEN `
  --jira-host https://yoursite.atlassian.net `
  --jira-email you@company.com `
  --jira-token $env:JIRA_TOKEN `
  --confluence-host https://confluence.example.net `
  --github-token $env:GITHUB_TOKEN
```

Then:

```powershell
. $HOME\.ai-kit\load-integrations.ps1
```

Restart Cursor after MCP changes.

## Safety

- PATs belong in **`~/.ai-kit/`** and user **`~/.cursor/mcp.json`** (outside git).
- **`setup-integrations.mjs`** appends ignore patterns to the **current repo’s `.gitignore`** so accidental copies (e.g. `integrations.env` in the project root) are not committed. Bitbucket uses the same `.gitignore` as git.
- Run manually in any product repo:

  ```powershell
  node path/to/context-kit/scripts/ensure-integration-gitignore.mjs --repo C:\your\app-repo
  ```

- Skip auto-update: `setup-integrations.mjs --no-gitignore`
- Do not put `BITBUCKET_TOKEN` into the Atlassian MCP block.
- Prefer `--interactive` so PATs are not passed on the command line.
