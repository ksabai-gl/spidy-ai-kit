# Generate code — {{REPO_NAME}}

Follow [`.cursor/commands/generate-code.md`](../../.cursor/commands/generate-code.md). Open [`docs/command-rules.md`](../../docs/command-rules.md) only if a rule here is unclear.

**Plan source:** this chat’s approved analyze plan, else `docs/reports/<TICKET>-plan.md` (fresh chat). Do not re-explore the whole ticket when the plan file exists.

**Three turns:**

1. **Preview** — `Will apply` + `Will skip` + `Assumptions` tables + optional single `Question`. Stop.
2. **Apply** (after `yes`) — edit only previewed files. No tests. No drive-by refactors. No scope expansion.
3. **Summary** — `Applied` table + `Verification` table + one `Next` recommendation, then save `docs/reports/<TICKET>-test-scope.md` and tell the user: **open a new chat and run `/generate-unit-tests <TICKET>`** — it reads that file, not this thread. Recommended whenever this chat is already long.

**Never:**
- Write tests (that's `/generate-unit-tests`).
- Add client-side duplicates of BFF/server concerns without evidence in this repo.
- Ask multi-part questions.
- Print prose. Tables and bullets only.
