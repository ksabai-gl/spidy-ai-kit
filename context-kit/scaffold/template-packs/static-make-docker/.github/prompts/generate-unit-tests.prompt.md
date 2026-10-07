---
mode: 'agent'
description: 'N/A for static Makefile+Docker repos - no unit test runner unless declared.'
---

# Generate unit tests - {{REPO_NAME}}

**N/A here** - this repo has no automated unit test runner.

**Before you act:** Read `{{MANIFEST_FILE}}`, `AGENTS.md`, and search for Vitest/Jest/Mocha config.
If none exist, **stop** with evidence. Do **not** add a test runner or `package.json` without approval.

If the user needs coverage, suggest manual browser verify or e2e in the **host SPA** that embeds this admin tool.
