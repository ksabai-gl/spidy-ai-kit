---
description: Open the AI kit dashboard in the browser — reviews and findings, trends, rule ideas, tests, health, token usage, with buttons for the kit's scripts and AI reviews. No model work.
---

# Dashboard

## Script first

`node <ai-kit>/dashboard/server.mjs --open` — the whole command. It starts a local page on `http://127.0.0.1:4477` and opens it.

1. Run that command **in the background** (it keeps running until stopped), wait two seconds, then read its output.
2. Reply with one line: the `Open:` link it printed (it carries a one-time key; the page only opens from that link). Nothing else.
3. Do not review, summarise or change anything. To stop it later, stop that background command (or Ctrl+C in a terminal).

Options: `--port <n>` · `--root <folder with the repos>` · `--reports <review-reports folder>`. Both folders can also be set on the page under **Settings** (saved in `~/.ai-kit/dashboard.json`).

From a terminal without Claude: `npm run dashboard` in the ai-kit folder, or `node ~/.ai-kit/dashboard/server.mjs --open`. On Windows, double-click `~/.ai-kit/dashboard/dashboard.bat` (the same options can follow it).

What it can do: see [docs/dashboard.md](<ai-kit>/docs/dashboard.md).
