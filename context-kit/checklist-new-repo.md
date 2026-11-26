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
- [ ] `.cursor/commands/` — `analyze-ticket.md`, `create-sdr.md`, `cross-repo-ticket.md`, `update-context.md`, `generate-code.md`, `generate-unit-tests.md`, `generate-integration-tests.md`, `generate-e2e-tests.md` (if this repo has a runner), `commit.md`, `quality-gate.md`, `code-review.md`, `final-report.md`, `setup-context.md`, `sync-context.md`, `sync-context-all.md`, `help.md`
- [ ] `.claude/commands/` — same set, mirrored
- [ ] `.github/prompts/` — same set, mirrored (`*.prompt.md`, with YAML frontmatter; **full body**, not stubs)
- [ ] Agent-mode commands in all three folders: `ticket`, `check`, `ship`, `qa`, `setup` (plus `setup-integrations`, `generate-ui-tests`, `generate-api-tests`, `generate-regression`)
- [ ] `.claude/agents/`, `.cursor/agents/`, `.github/agents/` (same nine) — `planner`, `coder`, `unit-tester`, `integration-tester`, `e2e-tester`, `ui-tester`, `api-tester`, `regression-writer`, `qa-scope`
- [ ] `docs/agents.md`, `docs/testing/cd-testing.md`
- [ ] `.github/copilot-instructions.md`
- [ ] `.github/instructions/*.instructions.md` (path-scoped Copilot rules, if present)
- [ ] `docs/architecture/sdr.template.md`
- [ ] `docs/commands.md`
- [ ] `docs/command-rules.md` (analyze first; no invented files; no N/A without evidence)
- [ ] `docs/context-authoring-standards.md` (size limits / progressive disclosure for `AGENTS.md`)
- [ ] `docs/mcp-tools.md` (optional MCP tool integration + CLI fallback)
- [ ] `docs/testing.md` + `docs/testing/validation-gate.md` + `docs/testing/quality-report.md` (actual results only; share via `docs/reports/`)
- [ ] `docs/testing/token-usage.md` + `.cursor/hooks.json` (Cursor) + `.claude/settings.json` hooks (Claude Code) + `.github/hooks/token-usage.json` (VS Code Copilot Agent; Preview)
- [ ] `docs/testing/ticket-plan.md` (analyze → `docs/reports/<TICKET>-plan.md` handoff for fresh chats)
- [ ] `.cursor/scripts/run-quality-gate.mjs` + `run-tests.mjs` + `run-commit.mjs` + `run-push.mjs` + `run-create-pr.mjs` + `run-sync-context.mjs` + `run-help.mjs` + `run-final-report.mjs` (+ `md-to-pdf.mjs` for SDR)
- [ ] `docs/common-tasks.md`
- [ ] `docs/ai-assisted-development.md` (from team guide + §14 filled)
- [ ] `sdlc.config.json` (coverage thresholds — from `sdlc.config.json.template`)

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

- [ ] Detected skills generated: check `AGENTS.md` → **Skills** table for which of
      `tanstack-query-best-practices` / `i18n-extraction` apply to this repo
- [ ] For each: `.claude/skills/<name>/SKILL.md`, `.cursor/rules/<name>.mdc`, and
      `.github/instructions/<name>.instructions.md` all exist (three-way mirror)
- [ ] No unrelated org skill packages committed in this repo (keep skills scoped to what this kit generated)

---

## Verification

- [ ] `npm run validate` (from `context-kit/scaffold/`) passes — no unresolved `{{VAR}}`, commands mirrored across Cursor/Claude/Copilot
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
