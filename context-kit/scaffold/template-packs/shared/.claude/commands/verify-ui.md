---
description: Verify UI
---

# Verify UI — {{REPO_NAME}}

Live check that a UI change actually renders and behaves as expected, using whatever browser-automation
tool is available in this session (an MCP browser/devtools server if connected, this repo's own Playwright
if it has one, or a manual walkthrough). See [docs/mcp-tools.md](../../docs/mcp-tools.md) for optional MCP
setup — this command works without one.

**Chat:** one Preview, then the check result. No essay.

## When to use

- After `/generate-code` touches a component, story, page, or route.
- The user says "check it in the browser", "does this look right", "verify the story".

## Do NOT use when

- No dev server, Storybook, or served UI exists in this repo (`{{MANIFEST_FILE}}` has no `dev`,
  `storybook`, or equivalent script, and no `Dockerfile`/`docker-compose.yml` serving a UI) — say so and
  stop; do not invent one.
- Only non-UI files changed (services, types, config) — nothing to render.

## 1. Detect how to reach the UI — read this repo, do not guess

| Source | What to look for |
|---|---|
| `{{MANIFEST_FILE}}` scripts | `dev`, `start`, `storybook`, `preview` |
| Framework config | Vite/webpack dev-server port, Storybook `main.ts`/`main.js` |
| `docker-compose.yml` / `Dockerfile` | Exposed port for a served static app |
| Router | Route path for the changed page (e.g. TanStack Router route tree) |

If a dev server is already running, reuse it — do not start a second one on a different port. If one is
needed and none is running, start it with the script found above (never an invented command), and stop it
afterward unless the user asked to keep it running.

## 2. Preview — stopping until you say yes

```
## Preview — stopping until you say yes

**Will check**
| URL / story | Why |
```

Only proceed to a live check after **yes**.

## 3. Check

Use the available browser-automation tool to open the target URL/story and check:

- Renders without a console error or blank screen
- The specific change described in this ticket is visible (element, text, state)
- No obvious layout break (overlap, overflow, missing image) at the default viewport

If no browser-automation tool is available in this session: say so, and give the user the exact URL and
steps to check manually instead of skipping silently.

## 4. Result

| Check | Status | Evidence |
|---|---|---|
| Renders | ✅ / ❌ | screenshot reference or console output |
| Change visible | ✅ / ❌ | what was seen |
| No layout break | ✅ / ❌ | — |

**Max 3 fix cycles.** If a check fails: propose the fix, **stop**, apply only after **yes**, then re-check
once. After 3 failed cycles, stop and report what still fails — do not keep looping silently.

## Benchmark

```
## Benchmark — /verify-ui
| Metric               | Value |
|-----------------------|-------|
| URLs / stories checked | <count> |
| Cycles run            | <count> (max 3) |
| Started               | yyyy-MM-dd HH:mm:ss |
| Ended                 | yyyy-MM-dd HH:mm:ss |
| Duration              | Xm Ys |
```

Next: `/quality-gate` — lint / test / build after the UI change is confirmed.
