# AI command rules (all tools)

Applies to **Cursor**, **Claude**, and **Copilot** for **every** slash command.

**Chat (strict):** Short. Tables and bullets. Exact plan / preview / result only. No extra paragraphs, no recap of these rules, no kit tutorial. The user will not read a wall of text. If they need more, they will ask.

1. **Analyze this repo first** — read `package.json` (scripts + deps), existing folders, and `AGENTS.md`. Do not assume another repo's stack.
2. **Do not invent** files, tools, tests, configs, runners, or commands that are not in this repo.
3. **Do not answer N/A** (or skip a layer) until you searched and can cite evidence (file path or `package.json`).
4. **Do not recommend extra slash commands** unless they apply to **this repo** and **this ticket**. Do not list a command "just in case".
5. If nothing relevant: state what you searched + what's missing + **ask** — do not create placeholders, fake implementations, or extra files.
6. **Test commands do not change production code.** If a new test or automation fails against existing app code, **keep the failure**, put it in the report (file, assertion, actual vs expected). Do **not** patch `src/` to go green, weaken the assertion, or `.skip` the test. Fix the **test** only if the test itself is wrong. Developers own the product fix.
7. **Preview → stop → yes → then apply.** Invoking a slash command is **not** permission to change the repo. Before **any** create / edit / commit / push / open PR: print the **Preview** (below) → **stop**. The user can drop, add, or keep items **now**. Resume only after **yes / apply / go / implement**. Do not apply “to save a round trip.”

**Preview (required in chat before apply):**

```
## Preview — stopping until you say yes

**Will apply / push / create**
| Item (path or action) | Why |

**Will ignore / skip / leave local**
| Item (path or action) | Why |

Change this list now. After **yes**, I do only the “Will apply” rows.
```

`/analyze-ticket` Turn 1, `/cross-repo-ticket` Turn 1, `/code-review`, `/final-report`, and `/quality-gate` Turn 1 are chat-only — they still **stop** after the output (no edits). If the next turn would edit or push, that turn needs this Preview first.
8. **Git.** Do not `git commit`, `git push`, create a branch, or open a PR until the user asked for that step in this chat. Propose the branch/PR first. **`/push-code`** analyzes files then pushes the feature branch (no unasked `.md`/kit). **`/create-pr`** opens the Bitbucket PR. Neither command **merges** `origin/{{PR_BASE}}` or merges the PR.
9. **Push vs PR.** `/push-code`: **analyze files first** (`git diff --name-only {{PR_BASE}}...HEAD`); refuse unasked `.md`, kit/context, reports, coverage, secrets; then fetch + `pull --ff-only` (this branch only) + `git push` (no `--force`). `/create-pr`: branch must already be on origin; create PR **feature branch → {{PR_BASE}}**. Do not `git merge origin/{{PR_BASE}}` in either command. Stop on conflicts / ff-only failure. Do not force-push.
10. **Scaffold / skills.** Do not run `--force` or `--overwrite-agents`. Do not add `-y` to `npx skills` unless the user asked. `--apply --force --confirm-overwrite` refreshes commands and **keeps** `AGENTS.md`.
11. **Answer it yourself first; ask only when you really must.** Do not invent AC, Confluence, APIs, files, or tests — but do not stop at the first unknown either. Search **this repo** (similar feature, conventions, tests), **Jira** (description, AC, comments, links), then the **linked** Confluence page. Then: **answered** → use it, cite the path; **assumable** (one option matches this repo's pattern and is cheap to change) → **decide it**, say *“Assuming X, because `path` does it that way”*, keep going; **must ask** (not derivable **and** a wrong choice changes behaviour, an API, data, permissions, or security) → ask, then stop. **Ready: No needs a real question** — “not fully clear” is not one. Assumptions alone still mean **Ready: Yes**, listed so the user can correct one line.
    - **Ask simply.** Plain English, **one or two** questions max, most important first. Offer the choice (`A or B?`) with **your** recommendation and one reason — never “please clarify the requirements”. Say in a few words why you need it and what happens next, then **stop**.
    - **No internal labels in the question.** Do not say `P0`, `[ASSUMED — confirm]`, `LIMITED`, or rule numbers to the user. Those are for the plan tables, not the conversation.
12. **Smallest acceptable change.** Plan, code, and tests cover **IN SCOPE in this repo only**. No redundant files, duplicate helpers, unused exports, extra folders, or “while we’re here” refactors. Reuse existing paths. If a file already does the job, extend it — do not add a parallel copy.
13. **Context is the source of truth.** Re-read root `AGENTS.md` (and folder `AGENTS.md`) at the **start of every command**. Do **not** edit context unless the user ran `/update-context` or you **ask permission** first (lasting rule only — never a Jira id). After they say **yes** and context is updated, later commands **must** follow the new `AGENTS.md`, not the old chat.
14. **Cross-repo and Confluence.** Do **not** search Confluence on every ticket. Linked Jira page → fetch that page only. Jira + this repo enough (bug / sustenance with clear AC) → skip search. Search only if Jira is **not enough**. If Jira and a fetched page **contradict**, stop and ask. `/cross-repo-ticket` is plans only; `/generate-code` runs **in the owning repo**. Do not copy SPA files into a DC PR (or the reverse).
15. **Crisp output.** Chat is the plan the user must approve. Give **only** the required template (Preview tables, Scope bullets, gate table, findings `file:line`). No redundant background, no “as a reminder”, no unused next-command lists. One next step at the end. After **yes**: what changed (paths) + that next step. Stop.
16. **Suggest the next command — one line, only when this one finished.** End a **successful** command with a single line: **`Next: /<command>`** + 3–8 words why. Use the chain below. Do **not** run it — the user types it.
    - **Finished** = the work this command owns is done: analysis accepted, files written, gate green (or explicitly waived), report produced, push/PR done.
    - **Not finished** = stopped for approval, **Ready: No**, **Need from you**, a failed gate, or a blocker. Then the next line is **what you need**, not a command.
    - Suggest **one** command that applies to **this** repo and **this** ticket (rule 4). No “options”, no full pipeline list. Skip a stage with evidence (e.g. no e2e runner in `package.json`) and name the one after it.

**Next-step chain (suggest one):**

| After | Next | Skip when |
|-------|------|-----------|
| `/analyze-ticket` Turn 1 | (none — wait for **yes**) | — |
| `/analyze-ticket` Turn 2, **Ready: Yes** | `/generate-code` | Other repos needed → `/cross-repo-ticket` first |
| `/analyze-ticket` Turn 2, plan wrong | `/refine-analysis` | — |
| `/cross-repo-ticket` Turn 2 | `/generate-code` **in the owning repo** | — |
| `/refine-analysis` | `/generate-code` | Still Ready: No → say what is needed |
| `/generate-code` | `/generate-unit-tests` | No hooks/utils changed → `/generate-integration-tests` |
| `/generate-unit-tests` | `/generate-integration-tests` | No component/provider changed → `/quality-gate` |
| `/generate-integration-tests` | `/generate-e2e-tests` | No e2e runner in `package.json` → `/quality-gate` |
| `/generate-e2e-tests` | `/quality-gate` | — |
| `/quality-gate` **pass** (or waived) | `/code-review` | — |
| `/code-review` | `/final-report` | — |
| `/final-report` | `/push-code` | — |
| `/push-code` | `/create-pr` | — |
| `/create-pr` | `/address-review` when reviewers comment | — |
| `/address-review` fixes applied | `/push-code` | — |
| `/update-context` | the command they were running | — |

**Analysis-only (chat is the output — still no product code):** `/analyze-ticket`, `/cross-repo-ticket`, `/refine-analysis`, `/code-review`, `/final-report` (write `docs/reports/` only if the user asks to save). `/quality-gate` Turn 1 runs scripts and reports — still **no file edits**.

**Two-turn reading (still no product code):** `/analyze-ticket` Turn 1 = Jira **headline + description** + **this repo** (real paths) + **type** + **Repos** table (`this repo enough` or **named** remotes + evidence from Jira/AGENTS). Confluence only if Jira is not enough. If still blocked: **ask**, **stop**. **Confirm** before Turn 2. No false AC, no invented files or remotes. **Turn 2** = Scope + **Files to change** table (Repo | File | Change | Why) + plan after **yes**. `/refine-analysis` if the plan is wrong.

**Files to change (Turn 2 of `/analyze-ticket` and `/cross-repo-ticket`):** every proposed file is listed with **which repo owns it**, the change (edit / new / test), and why. **This** repo: paths that exist. **Dependent** repos: **suggested only** — no edit, and `folder not open — confirm path` if it is not in the workspace. Both commands are **chat only**: nothing is created or edited until `/generate-code` runs **in the owning repo** after that repo is **Ready: Yes** and the user says yes there.

**Must stop for approval:** Print the **Preview** (will apply vs will ignore), then wait. `/analyze-ticket` Turn 1, `/cross-repo-ticket` Turn 1, `/generate-code`, `/generate-unit-tests`, `/generate-integration-tests`, `/generate-e2e-tests`, `/quality-gate` (if any check failed — propose fixes, wait; continue despite fail **only** on explicit waive), `/update-context`, `/push-code`, `/create-pr`, `/address-review`. Also stop before: new git branch, commit, push, Bitbucket PR, scaffold `--force`, `npx skills -y`. The user may change the Preview list **before** yes. Reviewer comments and suggested patches can be **wrong** — classify first, then wait.

**Reports:** only actual results from this run. Omit unmeasured metrics (including token usage if the tool did not show a count). No sample charts or placeholder tables. If the user asks to save, write markdown under `docs/reports/`. `/quality-gate` before `/code-review` (separate commands). `/final-report` runs **after** `/code-review` and includes that review’s findings — do not paste the code-review checklist; omit the review section if `/code-review` was not run.

**Wrong:** long essays, recap of command-rules, or extra “context” the user did not ask for.  
**Wrong:** invent Playwright because "every app needs e2e".  
**Wrong:** `/quality-gate` → fail and start editing **or** continue to `/code-review` in the same turn.  
**Wrong:** treat “yes” or running `/code-review` as a waive of a failed gate.  
**Wrong:** invent Prettier, `sonar-scanner`, Veracode, or a format script that is not in `package.json`.  
**Wrong:** run lint/test/build inside `/code-review` instead of `/quality-gate`.  
**Wrong:** reply "N/A" or "run `/generate-e2e-tests`" before opening `package.json`.  
**Wrong:** rewrite production so a new test passes.  
**Wrong:** `/address-review` → classify and start editing in the same turn.  
**Wrong:** `/analyze-ticket` or `/cross-repo-ticket` → Scope contract + implementation plan in the first response.  
**Wrong:** `/cross-repo-ticket` edits a file in any open folder, or plans paths for a repo that is not in the workspace.  
**Wrong:** `/analyze-ticket` runs `/cross-repo-ticket` on its own, or plans files in a repo that is not cloned.  
**Wrong:** suggest a next command after a **failed** gate, a **Ready: No**, or a turn that stopped for approval.  
**Wrong:** end with three or four “you could also run…” commands instead of one.  
**Right:** `Next: /generate-unit-tests` — hook changed in this ticket. (Then stop.)  
**Right:** “`job-dc` is open → run `/cross-repo-ticket`?” / “`question-service` is not cloned — clone it, add the folder, then run it.”  
**Right:** Turn 2 **Files to change** table: owning repo + path + edit/new/test + why; dependent repos marked **suggested**; nothing applied until `/generate-code` there.  
**Wrong:** invent Confluence / PRD / SDR when search found nothing useful.  
**Wrong:** invent extra ticket types (treat Story / new feature / enhancement as one **Story** bucket).  
**Wrong:** search Confluence on every ticket (bug / sustenance when Jira is enough).  
**Wrong:** crawl a Confluence space because the Jira has no link.  
**Wrong:** plan or code while a real must-ask question is unanswered (ask; stop).  
**Wrong:** `Ready: No — need more info` without searching this repo / Jira comments / the linked page first.  
**Wrong:** a blocking question with no suggested answer, or one an existing file already answers.  
**Wrong:** talking to the user in internal labels (`P0`, `[ASSUMED — confirm]`), or asking five questions at once.  
**Right:** “Assuming the empty state reuses `EmptyState` — `src/components/CandidateList` already does. Ready: Yes.”  
**Right:** “Should an expired link show the error page or redirect to login? I'd redirect (`src/routes/session.ts` does). Tell me which and I'll continue.”  
**Wrong:** extra files, duplicate utils, or a second helper that already exists in this repo.  
**Wrong:** `/update-context` (or edit `AGENTS.md`) without asking; or ignore updated `AGENTS.md` on the next command.  
**Wrong:** `/cross-repo-ticket` → generate mixed code for two remotes in one checkout.  
**Wrong:** treat a generic Confluence space page as this ticket’s spec.  
**Wrong:** apply a Bitbucket suggested patch without checking it against this repo.  
**Wrong:** `git commit` / `git push` / open a PR / edit files in the same turn as the Preview.  
**Wrong:** `/create-pr` merges `origin/{{PR_BASE}}` or merges the PR.  
**Wrong:** `/create-pr` when the feature branch is not on origin (use `/push-code` first).  
**Wrong:** `/create-pr` or `/push-code` while checked out on `{{PR_BASE}}`.  
**Wrong:** `/push-code` of unasked `.md`, kit/context, reports, coverage, or mixed kit+ticket.  
**Wrong:** scaffold `--force` without `--confirm-overwrite`, or `--overwrite-agents` on a rich `AGENTS.md`.  
**Right:** Preview two tables + “Reply yes or change the list.” Stop.  
**Right:** "Checked `package.json` — no playwright/cypress. No `test/` or `e2e/`. Stop and ask."  
**Right:** `/quality-gate` — re-read `package.json`; table of pass/fail; **stop** if fail; **fix** after yes, or **continue despite fail** only if they say so explicitly. Sonar = CI, not an invented CLI.  
**Right:** `/code-review` is findings only after the gate passed **or** an explicit waive.  
**Right:** test failed at `CandidateListContext.tsx` — report it; leave the failing test.  
**Right:** comment table (valid / invalid / partial) → stop → wait for yes → then one pass.  
**Wrong:** false analysis — extra AC, guessed files, or a second repo that Jira/this repo did not name.  
**Right:** `/analyze-ticket` Turn 1: Type + headline/description facts + repo paths + **Repos** table (`this repo enough` or named remotes + evidence) → confirm → stop.  
**Right:** bug with clear AC → `Confluence: skipped (Jira enough)`.  
**Right:** “Need from you: which Confluence page / confirm LIMITED host SPA. Stopping.”  
**Right:** one existing hook extended; no new unused file.  
**Right:** lasting convention found → ask “Run `/update-context`?” → after yes, re-read `AGENTS.md` before `/generate-code`.  
**Right:** Preview tables (will apply vs will ignore) → user changes the list → **yes** → then apply.  
**Right:** `/push-code` lists every file in the commits, refuses kit/md/junk, then fetches and pushes this feature branch only; `/create-pr` opens feature branch → `{{PR_BASE}}` without merging.

**Git sync (`/push-code` only — no merge of {{PR_BASE}}):**

1. **Analyze first.** `git status`, `git diff --name-only {{PR_BASE}}...HEAD`, `git log origin/{{PR_BASE}}..HEAD`. Classify each path.  
2. **Do not push** unasked `.md` (AGENTS, commands, kit docs), `.scaffold-ai-context/`, reports, coverage, secrets, or mixed kit+ticket. If those are already committed, **stop** — propose a ticket-only branch.  
3. Current branch is **not** `{{PR_BASE}}`.  
4. HARD GATE: **Will push** table + **Will ignore** table + commits + exact `git push` → stop until yes. User may drop files from the push list **now**.  
5. `git fetch origin`  
6. If this branch already exists on the remote: `git pull --ff-only`. If that fails, **stop** — do not rebase/force.  
7. Do **not** `git merge origin/{{PR_BASE}}`.  
8. `git push -u origin HEAD` (no `--force`).  
9. `/create-pr` is a **separate** command. It creates the Bitbucket PR; it does not push and does not merge.

**Cross-repo:** If this ticket needs other Git repos, name them from Jira/AGENTS/this repo — do **not** invent them. Give each a **Local status** — **open** (offer `/cross-repo-ticket`; the **user** runs it), **on disk** (ask them to add the folder), **not cloned** (ask them to clone first, then add). `/analyze-ticket` never starts `/cross-repo-ticket` by itself. A repo that is not open gets **no** planned files. If the user says the suggested repo is wrong, their name wins: update the table and stop again. One Bitbucket PR cannot span two remotes.
