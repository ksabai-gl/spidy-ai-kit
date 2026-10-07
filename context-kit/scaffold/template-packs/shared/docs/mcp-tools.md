# Optional MCP tool integration — {{REPO_NAME}}

Some commands (`/push-code`, `/create-pr`, `/verify-ui`) are more capable when the AI tool has an MCP
(Model Context Protocol) server connected — e.g. one that talks to this repo's Git host API, or one that
drives a real browser. **None of this is required.** Every command in this kit also works with plain CLI
commands (`git`, manual browser checks) when no MCP server is configured — see the fallback in each row
below.

## Why this is optional, not required context

The kit does not assume any particular MCP server, vendor, or internal endpoint — that would hardcode an
org's infrastructure into a generic template. Configure MCP servers per developer machine or per team,
outside of what this scaffold generates.

## Commands that can use an MCP server

| Command | With an MCP server | Without one (fallback — always available) |
|---|---|---|
| `/push-code` | A Git-host MCP server can push and read PR status directly | Plain `git fetch` / `git pull --ff-only` / `git push` (see the command file) |
| `/create-pr` | A Git-host MCP server can open the PR and return its URL | The Git host's own web UI / CLI (e.g. its `pr create` command), run by the user |
| `/address-review` | A Git-host MCP server can fetch PR comments directly | The user pastes reviewer comments into chat |
| `/verify-ui` | A browser-automation/devtools MCP server can open a URL and inspect the live DOM/console | The user checks the URL manually and describes/pastes what they see |

## Adding an MCP server (example — adjust for your tool)

Most AI IDEs read MCP server config from a project or user-level JSON file, for example:

```json
{
  "mcpServers": {
    "browser": {
      "command": "npx",
      "args": ["-y", "<your-browser-devtools-mcp-package>"]
    }
  }
}
```

**PAT / REST / MCP in one step:** from **this repo's root** (not the ai-kit clone) run

```powershell
node tools/ai-kit/setup-integrations.mjs --all --interactive --verify
```

(see [integrations-transport.md](integrations-transport.md)). `context-kit/scripts/setup-integrations.mjs` is a **different path that only exists inside the ai-kit clone itself** — do not use it here. Interactive setup asks **rest / mcp / both** per service, writes `~/.ai-kit/integrations.env` + `integrations.config.json`, and merges MCP only where transport allows. Commands follow [integrations-transport.md](integrations-transport.md). Do not commit tokens.

Check your IDE's MCP documentation for the exact config file location and schema — this varies by tool
(Cursor, Claude Code, VS Code, etc.) and is intentionally not duplicated here to avoid it going stale.

## Rules

- **Never required to answer N/A.** If no MCP server is connected, say so and use the CLI/manual fallback —
  do not block the command or invent a tool.
- **Same approval gates apply.** An MCP tool that can push, comment, or open a PR still needs the same
  Preview → stop → yes flow as the CLI path (see [command-rules.md](command-rules.md)).
- **Do not assume a specific server is installed.** Detect availability first (the tool/IDE will report if
  an MCP server is connected); do not hardcode a server name into a command's required path.
