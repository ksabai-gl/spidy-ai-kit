# Verify UI — {{REPO_NAME}}

**Follow** [`.cursor/commands/verify-ui.md`](../../.cursor/commands/verify-ui.md).

Uses whatever browser-automation tool is available this session (MCP browser/devtools server, this repo's
own Playwright, or manual). See [docs/mcp-tools.md](../../docs/mcp-tools.md) — optional, not required.

Preview the URL/story to check → **stop** → check after **yes**. Max **3** fix cycles; report what still
fails rather than looping. If no dev server / UI exists in this repo, say so with evidence — do not invent
one.
