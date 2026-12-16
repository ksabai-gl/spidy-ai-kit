---
description: Add a lasting rule to this repo's AGENTS.md. Leads only.
---

# Update context

## Script first

1. `node <ai-kit>/scripts/check-rule-drift.mjs` — shows what the repo `AGENTS.md` duplicates, contradicts or is missing against the global rules. Only the findings go to the model.
2. Model only for wording the one lasting rule.

Lasting repo rules only. Follow `<ai-kit>/templates/update-existing-context.md`.

**HARD GATE:** Print the Preview (context files **Will apply** vs **Will ignore**) → **stop**. Edit only the “Will apply” rows after **yes / apply / go**. Calling this command is **not** permission.

If you are in another command and notice a lasting convention: **ask** “May I run `/update-context`?” Do not edit `AGENTS.md` from a test command or a scope file.

**After yes:** update `AGENTS.md` first, then Copilot mirrors. Then say: later test commands / review **must re-read** this `AGENTS.md`.

**Before you act:** Follow this command file. Open [<ai-kit>/docs/command-rules.md](<ai-kit>/docs/command-rules.md) only if a rule here is unclear. — lasting rule only; no Jira id; do not invent files.

## What changed

<!-- describe -->
