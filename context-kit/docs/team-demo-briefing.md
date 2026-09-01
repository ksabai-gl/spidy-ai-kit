# Team demo briefing — AI Context Kit

Use this tomorrow. **Live Cursor + this doc** (or copy each section into a slide).  
Evidence file: `job-dc/docs/reports/ATS-131433-final-report-2026-08-14.pdf`

**Rule for the room:** only measured numbers. If we did not measure it, say so — do not invent %.

---

## Slide 1 — What this is (30 seconds)

Not a magic code generator. Not a second Jira bot.

**Repo rules + the same slash commands** in Cursor, Copilot, and Claude, so AI follows *this* repo.

- `AGENTS.md` = how this DC/SPA works  
- `/analyze-ticket` (T1 reading → stop → T2 plan) → (`/cross-repo-ticket` if 2+ remotes) → `/refine-analysis` if needed → `/generate-code` (after yes) → tests (after yes) → `/quality-gate` (report; fix after yes **or** explicit continue-despite-fail) → `/code-review` → `/final-report` → `/push-code` → `/create-pr` (after yes; does **not** merge) → `/address-review` if comments (analyze first; re-run after push)

Handouts: `docs/slash-commands-playbook.md` (each command) · `docs/classroom-training-plan.md` (execution plan).

**Bigger advantage:** fewer wrong files, fewer invented tools (e.g. Playwright in a library that has none), same workflow for every developer.

---

## Slide 2 — What people will ask (answer card)

| They ask | Say this |
|----------|----------|
| **Accuracy?** | For ATS-131433 we measured **83 / 83** Vitest passed (10 unit + 73 integration). That is test accuracy of *this run*, not “AI is 90% right forever.” |
| **Time taken?** | We did **not** time a human vs AI baseline. Do not quote days saved. We *can* show the path: analyze 11 Aug → code → tests 14 Aug → review → branch. |
| **Tokens?** | The tool **did not show a token count**. Omit. Next time: screenshot the tool usage panel if you want that metric. |
| **Will it cover everything?** | **No.** Per repo. Cross-repo (job-dc vs host SPA) is labelled **LIMITED leftover**, not invented. |
| **Edge cases / other ATS repos?** | Each repo gets its own context. Open that repo (or add it to the workspace). Context will not silently read a repo that is not there. |
| **Strategy?** | Scaffold each frontend repo. Refresh commands with `--apply --force --confirm-overwrite`. Don’t `--overwrite-agents` over a rich `AGENTS.md`. Ticket PRs stay ticket-only. |

---

## Slide 3 — Proof: ATS-131433 (real use case)

**Jira:** Bulk select → open carousel profile → action one → **keep others selected**; drop only the actioned id.

| What AI did | Result |
|-------------|--------|
| `/analyze-ticket` v1 | Too wide (list + preview). Marked `[INFERRED — CONFIRM]`. |
| `/refine-analysis` v2 | Carousel + `useSelections` + host must call a new ref. |
| `/generate-code` | `deselectByIds` → `deselectSelections` / `deselectSelectedApplications` |
| Tests | 83 passed, 0 failed. `useSelections.ts` statements **100%** (gate >85%). |
| `/code-review` | **Approve** job-dc API. Do not PR mixed `ai-adoption`. |
| Honest leftover | Host SPA still must call the ref on **success only**. |

**How context helped:** job-dc is a library. Context stopped “fix the whole ATS in one PR” and named the SPA leftover instead of faking SPA code.

---

## Slide 4 — How it helps real developers

| Without kit | With kit |
|-------------|----------|
| AI invents Playwright, routers, wrong folders | Reads `package.json` + `AGENTS.md` first |
| First plan is the whole product | IN / OUT / LIMITED contract |
| Green tests by rewriting product | Tests do not patch `src/` to go green |
| “Looks done” with no evidence | `/final-report` = files, tests, review, leftovers |

**It will not:** replace code review, know a closed host SPA, or auto-fix production incidents.

---

## Slide 5 — Will it cover everything? Strategy

**Covered today**

- Ticket work in **one** DC or SPA (analyze → code → tests → review → report → PR)  
- Cursor + Copilot + Claude **same commands**  
- Optional 0–3 skills (Query / i18n / Storybook) — **not required**

**Not covered (by design)**

- One file that sees all ATS repos  
- Monorepo-wide planning unless those repos are in the workspace  
- Token/ROI dashboards (we did not instrument that)

**Plan**

1. Clone `ai-context-kit` once.  
2. For a **new** repo: `node scaffold/scaffold-ai-context.mjs --repo <path> --apply`  
   To **refresh** commands after a kit change: add `--force --confirm-overwrite` (keeps `AGENTS.md`).  
   **Never `--overwrite-agents`** on job-dc / application-spa / prime.  
3. Fill `[CONFIRM]`, run `checklist-new-repo.md`.  
4. Daily: paste Jira key into `/analyze-ticket` in **that** repo (Turn 1 first).  
5. Cross-repo ticket: add **all involved** folders; `/cross-repo-ticket`; one PR per remote.

---

## Slide 6 — Metrics we can show vs next sprint

**Show tomorrow (measured)**

- Tests: 83 passed / 0 failed  
- Coverage: `useSelections` 100% stmts; carousel/list context >85% stmts  
- Scope quality: v1 wrong surface → v2 corrected (that *is* accuracy of planning)  
- PR hygiene: ticket branch `feat/ATS-131433-retain-bulk-selection` vs mixed `ai-adoption`

**Do not show (unmeasured)**

- Token consumption  
- “X% faster than a developer”  
- Company-wide accuracy %

**If leadership wants those later**

- Screenshot Cursor usage (tokens) per command  
- Timebox one ticket with/without kit (same person, same size story)  
- Count: wrong-file PRs / review comments before vs after

---

## Live demo order (10 minutes)

1. Open `job-dc` → `AGENTS.md` (10 s).  
2. Show command list in `.cursor/commands/`.  
3. ATS-131433 report PDF — coverage bars + code review.  
4. One code jump: `deselectByIds` / carousel ref.  
5. Scaffold dry-run command for “any repo.”  
6. Q&A using Slide 2 table.

**Close:** Context files make AI *local to the repo*. Tests prove the code. Leftovers stay visible. That is the accuracy story — not a fake 90%.
