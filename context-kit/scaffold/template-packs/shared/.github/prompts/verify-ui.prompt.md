---
mode: 'agent'
description: 'Live-check a UI change in a browser (MCP devtools if connected, else manual). Bounded to 3 fix cycles. N/A if this repo has no served UI.'
---

# Verify UI — {{REPO_NAME}}

Follow [`.cursor/commands/verify-ui.md`](../../.cursor/commands/verify-ui.md).

Detect the dev server / Storybook / served UI from `{{MANIFEST_FILE}}`, framework config, or
`docker-compose.yml` — do not invent a URL. Preview the target → **stop** → check after **yes** using
whatever browser tool is available this session (see [docs/mcp-tools.md](../../docs/mcp-tools.md) — optional).

Max **3** fix cycles. No UI/dev-server in this repo → say so with evidence and stop.
