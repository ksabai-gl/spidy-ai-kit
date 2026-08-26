# Code review — {{REPO_NAME}}

**Follow** [`.cursor/commands/code-review.md`](../../.cursor/commands/code-review.md).

**Separate from `/quality-gate`.** Do not run lint/test/build here. If the gate has not run this session, tell the user to run `/quality-gate` first. If it failed: **stop** unless they **explicitly** waived (“continue anyway”). `/code-review` is not a waive.

Findings only. Do not patch files in this turn.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — do not invent missing tests/tools; do not mark N/A without evidence; do not recommend extra commands unless they apply.
