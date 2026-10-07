---
mode: 'agent'
description: 'N/A for static Makefile+Docker repos - no integration test runner unless declared.'
---

# Generate integration tests - {{REPO_NAME}}

**N/A here** - this repo has no integration test runner.

**Before you act:** Read `{{MANIFEST_FILE}}`, `AGENTS.md`, and search for test harnesses.
If none exist, **stop** with evidence. Do **not** add MSW, Vitest, or `package.json` without approval.

Integration testing for services this admin calls belongs in the **backend or BFF** repos, not here.
