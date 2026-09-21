---
applyTo: "src/**/*.tsx,src/**/*.jsx,src/stories/**/*,src/routes/**/*"
description: Live UI verification guidance — check a rendered change before calling it done.
---

Follow `.claude/skills/verify-ui/SKILL.md` (source of truth). When a change under this path renders UI,
detect this repo's dev server / Storybook from `{{MANIFEST_FILE}}` or `docker-compose.yml`, open the
affected URL with whatever browser tool is available, and report render/console/layout status — do not
invent a URL or claim it works without checking. Max 3 fix cycles.
