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
11. **Not enough information → stop and ask.** Do not invent AC, Confluence, APIs, files, or tests. Mark guesses **`[INFERRED — CONFIRM]`**. If Jira + Confluence still leave a blocker: say what is missing, **ask the user to provide it**, **stop**. Do not mark Ready: Yes. Do not start `/generate-code`.
12. **Smallest acceptable change.** Plan, code, and tests cover **IN SCOPE in this repo only**. No redundant files, duplicate helpers, unused exports, extra folders, or “while we’re here” refactors. Reuse existing paths. If a file already does the job, extend it — do not add a parallel copy.
13. **Context is the source of truth.** Re-read root `AGENTS.md` (and folder `AGENTS.md`) at the **start of every command**. Do **not** edit context unless the user ran `/update-context` or you **ask permission** first (lasting rule only — never a Jira id). After they say **yes** and context is updated, later commands **must** follow the new `AGENTS.md`, not the old chat.
14. **Cross-repo and Confluence.** Fetch only pages that match **this** ticket. If Jira and Confluence **contradict**, stop and ask — do not pick a side. `/cross-repo-ticket` is plans only; `/generate-code` runs **in the owning repo** after Ready: Yes **for that repo**. Do not copy SPA files into a DC PR (or the reverse). Do not implement another remote from this checkout.
15. **Crisp output.** Chat is the plan the user must approve. Give **only** the required template (Preview tables, Scope bullets, gate table, findings `file:line`). No redundant background, no “as a reminder”, no unused next-command lists. One next step at the end. After **yes**: what changed (paths) + that next step. Stop.

**Analysis-only (chat is the output — still no product code):** `/analyze-ticket`, `/cross-repo-ticket`, `/refine-analysis`, `/code-review`, `/final-report` (write `docs/reports/` only if the user asks to save). `/quality-gate` Turn 1 runs scripts and reports — still **no file edits**.

**Two-turn reading (still no product code):** `/analyze-ticket` and `/cross-repo-ticket` are **not** a new `/jira-analysis` command. **Turn 1** = this Jira, then Confluence: **linked pages first**; if none, **search from the Jira text** (key + distinctive AC words) — not a space crawl, not embeddings. Fetch only the few pages that match this ticket. **Ask the human** (URL / paste / PDF) only if search is empty or ambiguous. Do **not** invent PRD/SDR. **Stop** after the reading. **Turn 2** = Scope contract + plan, only after **yes / looks good / go**. `/refine-analysis` is for after Turn 2, when the **plan** is wrong.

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
**Wrong:** invent Confluence / PRD / SDR when search found nothing useful.  
**Wrong:** crawl a Confluence space because the Jira has no link.  
**Wrong:** plan or code when a P0 question is still unanswered (ask; stop).  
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
**Right:** `/analyze-ticket` Turn 1 (Jira + linked Confluence) → stop → Turn 2 Scope + plan after yes.  
**Right:** no Jira Confluence link → search from ticket text → fetch 1–3 matching pages; ask URL / paste / PDF only if that fails.  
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

**Cross-repo:** If this ticket needs other Git repos, do **not** invent them. If those folders are in the workspace, `/cross-repo-ticket` (one plan per repo, N PRs, producers first). If any required repo is not open, stop and ask. One Bitbucket PR cannot span two remotes.
