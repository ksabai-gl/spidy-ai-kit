# New repo — AI context setup checklist

Use after bootstrap prompt (human + AI) or manual setup.

---

## Planning (before AI)

- [ ] Repo type confirmed: **DC library** / **SPA**
- [ ] Reference repo chosen: **similar repo in your org** (see [examples/](../examples/) if needed)
- [ ] Main feature areas listed (for analyze-ticket focus)
- [ ] Yarn scripts documented
- [ ] Decision: **thin context only** (not full generator)

---

## Files created

### Required

- [ ] Root `AGENTS.md` (include slash-command table)
- [ ] `CLAUDE.md` → `@AGENTS.md`
- [ ] `.cursor/commands/analyze-ticket.md`
- [ ] `.cursor/commands/create-sdr.md`
- [ ] `.cursor/commands/refine-analysis.md`
- [ ] `.cursor/commands/update-context.md`
- [ ] `.cursor/commands/generate-code.md`
- [ ] `.cursor/commands/generate-unit-tests.md`
- [ ] `.cursor/commands/generate-integration-tests.md`
- [ ] `.cursor/commands/final-report.md`
- [ ] `.cursor/commands/create-pr.md`
- [ ] `.cursor/commands/code-review.md`
- [ ] `.claude/commands/` mirrors of the same commands
- [ ] `.github/copilot-instructions.md` (full AGENTS mirror for Copilot)
- [ ] `.github/instructions/*.instructions.md` (path-scoped Copilot rules)
- [ ] `.github/prompts/analyze-ticket.prompt.md` (**full body**, same as Cursor — not a stub)
- [ ] `.github/prompts/create-sdr.prompt.md`
- [ ] `.github/prompts/cross-repo-ticket.prompt.md`
- [ ] `.github/prompts/refine-analysis.prompt.md`
- [ ] `.github/prompts/generate-code.prompt.md`
- [ ] `.github/prompts/generate-unit-tests.prompt.md`
- [ ] `.github/prompts/generate-integration-tests.prompt.md`
- [ ] `.github/prompts/quality-gate.prompt.md`
- [ ] `.github/prompts/code-review.prompt.md`
- [ ] `.github/prompts/final-report.prompt.md`
- [ ] `.github/prompts/push-code.prompt.md`
- [ ] `.github/prompts/create-pr.prompt.md`
- [ ] `.github/prompts/address-review.prompt.md`
- [ ] `docs/architecture/sdr.template.md`
- [ ] `docs/commands.md`
- [ ] `docs/command-rules.md` (analyze first; no invented files; no N/A without evidence)
- [ ] `docs/testing/quality-report.md` (actual results only; share via `docs/reports/`)
- [ ] `docs/testing/token-usage.md` + `.cursor/hooks.json` (per-command token log; optional until Hooks enabled in Cursor)
- [ ] `docs/testing/ticket-plan.md` (analyze → `docs/reports/<TICKET>-plan.md` handoff for fresh chats)
- [ ] `.cursor/scripts/run-quality-gate.mjs` + `run-tests.mjs` (terminal-first gate/tests)
- [ ] `docs/common-tasks.md`
- [ ] `docs/ai-assisted-development.md` (from team guide + §14 filled)

### Scoped (match repo layout)

- [ ] `src/api/AGENTS.md`
- [ ] `src/components/AGENTS.md` (or equivalent)
- [ ] `src/hooks/AGENTS.md`
- [ ] `src/stories/AGENTS.md`
- [ ] `src/test-utils/AGENTS.md`
- [ ] `.github/instructions/*.instructions.md` per area

### Optional mirrors

- [ ] `.claude/commands/` (same as `.cursor/commands/`)

---

## Skills

- [ ] Optional skills installed (0–3) — see org `examples/` or agent recommendation
- [ ] `skills-lock.json` matches `.agents/skills/`
- [ ] No nested org skills clone committed in repo (if using external skills registry)

---

## Verification

- [ ] `/refine-analysis` with v1 + corrections → updated Scope contract, no AGENTS.md edit
- [ ] `/analyze-ticket` + sample Jira → real file paths, P0 questions
- [ ] Ask AI for a test snippet → uses `'test-utils'` (or repo convention)
- [ ] `yarn lint` passes
- [ ] `yarn test` passes
- [ ] `yarn build` passes
- [ ] No stale `.sync-domain-component-agent-config.json`

---

## Team rollout

- [ ] Link `docs/ai-assisted-development.md` from `docs/commands.md`
- [ ] Share [ai-assisted-development-guide.md](../ai-assisted-development-guide.md) with team
- [ ] Schedule 15-min demo (optional)
- [ ] Repo owner assigned for `AGENTS.md` maintenance

---

## Sign-off

| Field | Value |
|-------|-------|
| Repo | |
| Date | |
| Setup by | |
| Reviewed by | |
