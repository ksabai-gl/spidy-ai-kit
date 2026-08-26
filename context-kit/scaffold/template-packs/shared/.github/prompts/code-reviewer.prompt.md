---
mode: 'agent'
description: 'Pre-PR code review against AGENTS.md and validation gate.'
---

# Code review — {{REPO_NAME}}

Follow [`.cursor/commands/code-review.md`](../../.cursor/commands/code-review.md) and [docs/testing/validation-gate.md](../../docs/testing/validation-gate.md).

**Separate from `/quality-gate`.** Do not run lint/test/build here. If `/quality-gate` has not run this session, tell the user to run it first and stop. If it failed: stop unless they **explicitly** waived (“continue anyway”). `/code-review` is not a waive.

Check tests use **{{TEST_IMPORT}}**. Confirm Test scope from analyze-ticket is covered. Findings only — do not patch files in this turn.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — do not invent missing tests/tools; do not mark N/A without evidence; do not recommend extra commands unless they apply.
