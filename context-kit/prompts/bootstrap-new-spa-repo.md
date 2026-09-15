# Bootstrap prompt — new SPA repo

Copy below into Cursor Agent chat with the **target SPA repo** as workspace root.

Add **one similar SPA reference repo** from your org — adapt, do not copy library-only rules.

---

## Prompt (copy from here)

You are setting up **AI-assisted development context** for a **SPA** (single-page application) repo.

### Inputs (fill before sending)

- **Target repo:** `<name/path>`
- **Reference SPA in workspace:** `<similar app in your org>`
- **Main modules:** `<e.g. checkout, admin, onboarding>`
- **E2E tool:** `<Playwright | Cypress | Selenium | none>`
- **PR base branch:** `<develop | main | master>`

### Hard rules

1. **Plan first** — wait for approval before edits.
2. **No bulk generator sync** — thin context only.
3. **Read the actual repo** — routes, API, test setup, env.
4. **Do not copy** library-only rules (Storybook export via build.ts, no router) unless this repo is a library.
5. **`AGENTS.md` is canonical.**

### Step 1 — Discovery

Summarize: stack, router, API layer, unit + e2e test setup, main feature modules, existing AI files.

Output **Plan** table; stop for approval.

### Step 2 — After approval

Create/update:

- Root `AGENTS.md`, `CLAUDE.md`, scoped `src/**/AGENTS.md`
- `.cursor/commands/` + `.claude/commands/` + `.github/prompts/` (always all three): analyze-ticket, create-sdr, cross-repo-ticket, refine-analysis, update-context, quality-gate, code-review, generate-code, generate-unit-tests, generate-integration-tests, final-report, push-code, create-pr
- `/generate-e2e-tests` **only if** repo has Playwright/Cypress/Selenium
- `docs/testing.md`, unit-test doc, e2e doc (if applicable), `docs/testing/validation-gate.md`
- Copilot mirrors + prompts
- **Skills:** optional 0–3 based on repo

Use **reference SPA** for command structure only — content must match **this** repo.

### Step 3 — Verification

- Sample `/analyze-ticket` Turn 1 uses a real Jira key and **stops** (no plan yet)
- lint / test / build pass

### Repo-specific inputs

- **Repo path:** `<path>`
- **Reference SPA:** `<name in your org>`
- **E2E:** `<yes/no + tool>`

---

## After setup

[checklist-new-repo.md](../checklist-new-repo.md) + team usage guide.

**iCIMS users:** [examples/icims/README.md](../../examples/icims/README.md)
