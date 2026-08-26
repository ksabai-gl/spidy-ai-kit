# AI command rules (all tools)

Applies to **Cursor**, **Claude**, and **Copilot** for **every** slash command.

1. **Analyze this repo first** — read `package.json` (scripts + deps), existing folders, and `AGENTS.md`. Do not assume another repo's stack.
2. **Do not invent** files, tools, tests, configs, runners, or commands that are not in this repo.
3. **Do not answer N/A** (or skip a layer) until you searched and can cite evidence (file path or `package.json`).
4. **Do not recommend extra slash commands** unless they apply to **this repo** and **this ticket**. Do not list a command "just in case".
5. If nothing relevant: state what you searched + what's missing + **ask** — do not create placeholders, fake implementations, or extra files.
6. **Test commands do not change production code.** If a new test or automation fails against existing app code, **keep the failure**, put it in the report (file, assertion, actual vs expected). Do **not** patch `src/` to go green, weaken the assertion, or `.skip` the test. Fix the **test** only if the test itself is wrong. Developers own the product fix.
7. **Human approval before create / edit.** Invoking a slash command is **not** permission to change the repo. If the next step would **create or edit files**, **commit**, **push**, or **open a PR**: analyze in chat → show what is valid vs not and the exact change you propose → **stop**. Resume only after the user says **yes / apply / go / implement** (or equivalent). Do not implement “to save a round trip.” Wrong edits cost more than one confirmation.
8. **Git.** Do not `git commit`, `git push`, create a branch, or open a PR until the user asked for that step in this chat. Propose the branch/PR first.
9. **Sync before push / PR.** After approval, **fetch and integrate latest remote** before `git push` or opening a PR — see **Git sync** below. Do not force-push. If merge conflicts appear, **stop** and list the files; do not push a conflicted tree.
10. **Scaffold / skills.** Do not run `--force` or `--overwrite-agents`. Do not add `-y` to `npx skills` unless the user asked. `--apply --force --confirm-overwrite` refreshes commands and **keeps** `AGENTS.md`.

**Analysis-only (chat is the output — still no product code):** `/analyze-ticket`, `/cross-repo-ticket`, `/refine-analysis`, `/code-review`, `/final-report` (write `docs/reports/` only if the user asks to save). `/quality-gate` Turn 1 runs scripts and reports — still **no file edits**.

**Two-turn reading (still no product code):** `/analyze-ticket` and `/cross-repo-ticket` are **not** a new `/jira-analysis` command. **Turn 1** = this Jira, then Confluence: **linked pages first**; if none, **search from the Jira text** (key + distinctive AC words) — not a space crawl, not embeddings. Fetch only the few pages that match this ticket. **Ask the human** (URL / paste / PDF) only if search is empty or ambiguous. Do **not** invent PRD/SDR. **Stop** after the reading. **Turn 2** = Scope contract + plan, only after **yes / looks good / go**. `/refine-analysis` is for after Turn 2, when the **plan** is wrong.

**Must stop for approval:** `/analyze-ticket` Turn 1, `/cross-repo-ticket` Turn 1, `/generate-code`, `/generate-unit-tests`, `/generate-integration-tests`, `/generate-e2e-tests`, `/quality-gate` (if any check failed — propose fixes, wait; continue despite fail **only** on explicit waive), `/update-context`, `/create-pr`, `/address-review`. Also stop before: new git branch, commit, push, Bitbucket PR, scaffold `--force`, `npx skills -y`. Reviewer comments and suggested patches can be **wrong** — classify first, then wait.

**Reports:** only actual results from this run. Omit unmeasured metrics (including token usage if the tool did not show a count). No sample charts or placeholder tables. If the user asks to save, write markdown under `docs/reports/`. `/quality-gate` before `/code-review` (separate commands). `/final-report` runs **after** `/code-review` and includes that review’s findings — do not paste the code-review checklist; omit the review section if `/code-review` was not run.

**Wrong:** invent Playwright because "every app needs e2e".  
**Wrong:** `/quality-gate` → fail and start editing **or** continue to `/code-review` in the same turn.  
**Wrong:** treat “yes” or running `/code-review` as a waive of a failed gate.  
**Wrong:** invent Prettier, `sonar-scanner`, or a format script that is not in `package.json`.  
**Wrong:** run lint/test/build inside `/code-review` instead of `/quality-gate`.  
**Wrong:** reply "N/A" or "run `/generate-e2e-tests`" before opening `package.json`.  
**Wrong:** rewrite production so a new test passes.  
**Wrong:** `/address-review` → classify and start editing in the same turn.  
**Wrong:** `/analyze-ticket` or `/cross-repo-ticket` → Scope contract + implementation plan in the first response.  
**Wrong:** invent Confluence / PRD / SDR when search found nothing useful.  
**Wrong:** crawl a Confluence space because the Jira has no link.  
**Wrong:** apply a Bitbucket suggested patch without checking it against this repo.  
**Wrong:** `git commit` / `git push` / open a PR in the same turn as the draft.  
**Wrong:** `git push` or open a PR without `git fetch` + merge of `origin/{{PR_BASE}}`.  
**Wrong:** scaffold `--force` without `--confirm-overwrite`, or `--overwrite-agents` on a rich `AGENTS.md`.  
**Right:** "Checked `package.json` — no playwright/cypress. No `test/` or `e2e/`. Stop and ask."  
**Right:** `/quality-gate` — re-read `package.json`; table of pass/fail; **stop** if fail; **fix** after yes, or **continue despite fail** only if they say so explicitly. Sonar = CI, not an invented CLI.  
**Right:** `/code-review` is findings only after the gate passed **or** an explicit waive.  
**Right:** test failed at `CandidateListContext.tsx` — report it; leave the failing test.  
**Right:** comment table (valid / invalid / partial) → stop → wait for yes → then one pass.  
**Right:** `/analyze-ticket` Turn 1 (Jira + linked Confluence) → stop → Turn 2 Scope + plan after yes.  
**Right:** no Jira Confluence link → search from ticket text → fetch 1–3 matching pages; ask URL / paste / PDF only if that fails.  
**Right:** `git fetch` + pull this branch + merge `origin/{{PR_BASE}}` **before** push/PR; stop on conflicts.

**Git sync (before every push and `/create-pr`):**

1. Working tree clean (or only the files this ticket should commit).  
2. `git fetch origin`  
3. If this branch already exists on the remote: `git pull --ff-only` (uses the upstream). If that fails, **stop** — do not rebase/force to “make it work.”  
4. `git merge origin/{{PR_BASE}}` (bring in latest base).  
5. If conflicts: list paths, **stop**, do not push, do not open the PR.  
6. Then `git push` (no `--force`). Then open the Bitbucket PR if that was requested.

**Cross-repo:** If this ticket needs other Git repos, do **not** invent them. If those folders are in the workspace, `/cross-repo-ticket` (one plan per repo, N PRs, producers first). If any required repo is not open, stop and ask. One Bitbucket PR cannot span two remotes.
