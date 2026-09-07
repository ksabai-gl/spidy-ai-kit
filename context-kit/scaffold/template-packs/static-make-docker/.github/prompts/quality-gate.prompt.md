---
mode: 'agent'
description: 'Run bundle + Docker build checks for a static Makefile+Docker admin repo. No npm. Report pass/fail.'
---

# Quality gate — {{REPO_NAME}}

Follow [`.cursor/commands/quality-gate.md`](../../.cursor/commands/quality-gate.md).

**Diff scope:** changed files only — list diff first; bundle/Docker only when JS/build inputs changed. No `package.json` — never suggest npm/yarn. Turn 1 = run in-scope checks, report, then **stop**.
