---
mode: 'agent'
description: 'Final ticket report — summary, coverage, leftovers, PR ready. No code.'
---

# Final report — {{REPO_NAME}}

Follow [`.cursor/commands/final-report.md`](../../.cursor/commands/final-report.md) and [`AGENTS.md`](../../AGENTS.md).

Produce a **final ticket report**. No code. Not a postmortem.

After tests, `/quality-gate`, **and** `/code-review`. Then `/push-code` then `/create-pr`.

Required sections: Summary, Scope delivered, Changes, Tests / validation, Metrics (actual numbers only — [docs/testing/quality-report.md](../../docs/testing/quality-report.md)), **Code review** (from the review that already ran — omit if skipped; do not paste the checklist), Risks / follow-ups, Ready for PR. Save `docs/reports/` for sharing.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — only mark a test layer N/A if you checked this repo (cite path or `package.json`). Do not list leftover commands that do not apply.
