---
mode: 'agent'
description: 'Update lasting repo AI context (AGENTS.md + Copilot mirrors). Leads only.'
---

# Update context - {{REPO_NAME}}

Lasting repo rules only. Follow `ai-kit/context-kit/prompts/update-existing-context.md` (path relative to where you cloned the kit).

**HARD GATE:** Print the Preview (context files **Will apply** vs **Will ignore**) -> **stop**. Edit only the "Will apply" rows after **yes / apply / go**. Calling this command is **not** permission.

If you are in another command and notice a lasting convention: **ask** "May I run `/update-context`?" Do not edit `AGENTS.md` from `/generate-code` or a ticket plan.

**After yes:** update `AGENTS.md` first, then Copilot mirrors. Then say: later `/generate-code` / tests / review **must re-read** this `AGENTS.md`.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. - lasting rule only; no Jira id; do not invent files.

## What changed

<!-- describe -->
