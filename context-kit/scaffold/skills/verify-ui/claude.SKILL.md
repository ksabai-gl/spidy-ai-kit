---
name: verify-ui
description: >
  Live UI verification for {{REPO_NAME}}. Use when a component, page, story, or route was just changed,
  or the user asks "does this look right", "check it in the browser", "verify the story". Detects this
  repo's dev server or Storybook, opens the affected URL with whatever browser-automation tool is
  connected this session, and reports render/console/layout results. Skip when this repo has no dev
  server or Storybook (`{{MANIFEST_FILE}}` has no `dev`/`build`/`storybook` script and no
  `docker-compose.yml` serving a UI), or when only non-UI files changed.
metadata:
  version: 1.0.0
---

# Verify UI — {{REPO_NAME}}

Confirm a UI change actually renders and behaves as expected, using whatever browser-automation tool is
available this session (an MCP browser/devtools server if connected, this repo's own Playwright if it has
one, or a manual walkthrough with the user). See `docs/mcp-tools.md` for optional MCP setup — this skill
works without one.

## 1. Detect how to reach the UI — read this repo, do not guess

| Source | What to look for |
|---|---|
| `{{MANIFEST_FILE}}` scripts | `dev`, `start`, `storybook`, `preview` |
| Framework config | Vite/webpack dev-server port, Storybook `main.ts`/`main.js` |
| `docker-compose.yml` / `Dockerfile` | Exposed port for a served static app |
| Router | Route path for the changed page (e.g. TanStack Router route tree) |

If a dev server is already running, reuse it. If one is needed and none is running, start it with the
script found above (never an invented command), and stop it afterward unless asked to keep it running.

## 2. Say what you are about to check, then check it

State the URL/story and why, before opening it — this is a standing capability, not a gated command, but
starting a server or opening a browser is still an action the user should see coming.

Use the available tool to open the target and check:

- Renders without a console error or blank screen
- The specific change is visible (element, text, state)
- No obvious layout break (overlap, overflow, missing image) at the default viewport

If no browser-automation tool is available this session: say so, and give the exact URL/steps to check
manually instead of skipping silently.

## 3. Result

Report a compact table: `Check | Status (✅/❌) | Evidence`. **Max 3 fix cycles** — propose a fix, apply it,
re-check once. After 3 failed cycles, stop and report what still fails rather than looping.

## Do NOT

- Invent a dev-server command or port that is not in this repo's config.
- Treat an API response check as a UI check.
- Keep retrying past 3 cycles without telling the user.
