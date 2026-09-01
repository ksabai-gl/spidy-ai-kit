---
mode: 'agent'
description: 'Implement the feature/fix following AGENTS.md. No antipatterns.'
---

# Generate code — {{REPO_NAME}}

Follow [`.cursor/commands/generate-code.md`](../../.cursor/commands/generate-code.md), [`AGENTS.md`](../../AGENTS.md), and [docs/testing/validation-gate.md](../../docs/testing/validation-gate.md).

**HARD GATE:** Propose files (Preview: **Will apply** vs **Will ignore**) → **stop**. Implement only “Will apply” after **yes / apply / go**. Re-read `AGENTS.md`. If info is missing, ask — do not invent. Smallest IN SCOPE change; no redundant code.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — analyze this repo first; do not invent files; do not N/A without evidence; do not add extra commands unless they apply.
