# Setup integrations (Jira / Confluence / Bitbucket / GitHub)

**Source of truth:** `context-kit/scaffold/template-packs/shared/tools/ai-kit/`.  
Scripts in this folder are **thin forwarders** so the ai-kit clone path still works.

One interactive script stores **PATs on your machine** and records **REST vs MCP** per service. Slash commands follow that config.

```powershell
cd C:\aiCk
# Preferred in product repos (after scaffold):
node tools/ai-kit/setup-integrations.mjs --all --interactive --verify

# Equivalent in the ai-kit clone (forwards to tools/ai-kit):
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
| Jira | `tools/ai-kit/fetch-jira-issue.mjs` in product repos; `context-kit/scripts/` forwards in ai-kit clone | Atlassian Rovo |
| Confluence | `fetch-confluence-page.mjs` | Atlassian Rovo |
| Bitbucket Server | `run-create-pr.mjs` when origin is Bitbucket, `fetch-bitbucket-pr.mjs` | Not available — forced `rest` |
| GitHub | `run-create-pr.mjs` when origin is GitHub (`GITHUB_TOKEN`) | GitHub MCP when transport allows |

Scaffolded repos: [integrations-transport.md](../scaffold/template-packs/shared/docs/integrations-transport.md).

## Example (non-interactive)

```powershell
node context-kit/scripts/setup-integrations.mjs --all --verify `
  # (forwards to tools/ai-kit — same behavior)
```

## Gitignore helper

```powershell
node context-kit/scripts/ensure-integration-gitignore.mjs --repo C:\your\app-repo
```

## Phase A note

Do not reintroduce full script copies under `context-kit/scripts/`. Edit only `scaffold/template-packs/shared/tools/ai-kit/`. Golden hashes: `scaffold/lib/tools-ai-kit-golden-hashes.json` (enforced by `scaffold/lib/tools-ai-kit-golden.test.mjs`).
