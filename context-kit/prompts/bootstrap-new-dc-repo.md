# Bootstrap prompt — new component library repo

Copy below into Cursor Agent chat with the **target repo** as workspace root.

Add **one similar reference repo** from your org to the workspace — adapt patterns, do not copy blindly.

---

## Prompt (copy from here)

You are setting up **AI-assisted development context** for a **component library** repo.

### Inputs (fill before sending)

- **Target repo:** `<name/path>`
- **Reference repo in workspace:** `<similar published UI library in your org>`
- **Main feature areas:** `<e.g. DataGrid, filters, forms>`
- **PR base branch:** `<master | main | develop>`
- **Git remote (optional):** `<host/project/repo for create-pr prompt>`

### Hard rules

1. **Plan first** — file list + summary; **wait for approval** before edits.
2. **No bulk generator sync** — thin context (~15–25 files), not 100+ auto-dumped files.
3. **Read the actual repo** — `package.json`, `src/`, existing docs.
4. **Do not copy** SPA-only rules (router, Playwright) into a library repo.
5. **`AGENTS.md` is canonical** — Copilot mirrors it.

### Step 1 — Discovery

Summarize: stack versions, public vs internal layout, API layer, test helper pattern, yarn scripts, existing AI files, main feature areas for `/analyze-ticket` focus.

Output **Plan** table; stop for approval.

### Step 2 — After approval

Create/update:

- `AGENTS.md`, `CLAUDE.md`, `docs/commands.md`, `docs/common-tasks.md`, `docs/ai-assisted-development.md`
- `src/**/AGENTS.md` for major areas (api, components, hooks, test-utils, stories — as applicable)
- `.cursor/commands/` + `.claude/commands/` + `.github/prompts/` (always all three): analyze-ticket, create-sdr, cross-repo-ticket, refine-analysis, update-context, quality-gate, code-review, generate-code, generate-unit-tests, generate-integration-tests, final-report, push-code, create-pr
- `.github/copilot-instructions.md`, `.github/instructions/`
- `docs/testing.md` + unit-test doc for detected runner (Vitest/Jest/Mocha)
- **Skills:** optional — recommend 0–3 based on repo; see org examples if any

Use **reference repo** only for structure — all paths and names must match **this** repo.

### Step 3 — Verification

- [ ] `/analyze-ticket` Turn 1 references a real Jira key and **stops** before the plan
- [ ] Tests follow this repo's test-helper convention
- [ ] lint / test / build pass

Do not commit unless I ask.

---

## After setup

1. [checklist-new-repo.md](../checklist-new-repo.md)
2. [ai-assisted-development-guide.md](../../ai-assisted-development-guide.md) → `docs/ai-assisted-development.md`

**iCIMS users:** see [examples/icims/README.md](../../examples/icims/README.md) for reference repo names.
