---
mode: 'agent'
description: 'Implement previewed changes only. No tests. Preview → yes → apply → post-summary.'
---

# Generate code — {{REPO_NAME}}

Follow [`.cursor/commands/generate-code.md`](../../.cursor/commands/generate-code.md) and [`docs/command-rules.md`](../../docs/command-rules.md).

**Three turns:**

1. **Preview** — `Will apply` + `Will skip` + `Assumptions` tables + optional single `Question`. Stop.
2. **Apply** (after `yes`) — edit only previewed files. No tests. No drive-by refactors. No scope expansion.
3. **Summary** — `Applied` table + `Verification` table + one `Next` recommendation. Nothing else.

**Never:**
- Write tests (that's `/generate-unit-tests`).
- Add client-side duplicates of BFF/server concerns without evidence in this repo.
- Ask multi-part questions.
- Print prose. Tables and bullets only.
