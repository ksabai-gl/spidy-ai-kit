# AI command rules (all tools)

Applies to **Cursor**, **Claude**, and **Copilot** for **every** slash command.

1. **Analyze this repo first** — read `package.json` (scripts + deps), existing folders, and `AGENTS.md`. Do not assume another repo's stack.
2. **Do not invent** files, tools, tests, configs, runners, or commands that are not in this repo.
3. **Do not answer N/A** (or skip a layer) until you searched and can cite evidence (file path or `package.json`).
4. **Do not recommend extra slash commands** unless they apply to **this repo** and **this ticket**. Do not list a command "just in case".
5. If nothing relevant: state what you searched + what's missing + **ask** — do not create placeholders, fake implementations, or extra files.
6. **Test commands do not change production code.** If a new test or automation fails against existing app code, **keep the failure**, put it in the report (file, assertion, actual vs expected). Do **not** patch `src/` to go green, weaken the assertion, or `.skip` the test. Fix the **test** only if the test itself is wrong. Developers own the product fix.

**Reports:** only actual results from this run. Omit unmeasured metrics (including token usage if the tool did not show a count). No sample charts or placeholder tables. Save a shareable markdown file under `docs/reports/` so others can read it. `/final-report` runs **after** `/code-review` and includes that review’s findings — do not paste the code-review checklist; omit the review section if `/code-review` was not run.

**Wrong:** invent Playwright because "every app needs e2e".  
**Wrong:** reply "N/A" or "run `/generate-e2e-tests`" before opening `package.json`.  
**Wrong:** rewrite production so a new test passes.  
**Right:** "Checked `package.json` — no playwright/cypress. No `test/` or `e2e/`. Stop and ask."  
**Right:** test failed at `CandidateListContext.tsx` — report it; leave the failing test.

**Cross-repo:** If this ticket needs other Git repos, do **not** invent them. If those folders are in the workspace, `/cross-repo-ticket` (one plan per repo, N PRs, producers first). If any required repo is not open, stop and ask. One Bitbucket PR cannot span two remotes.
