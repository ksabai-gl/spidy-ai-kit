# AI command rules (all tools)

Applies to **Cursor**, **Claude**, and **Copilot** for **every** slash command.

**Chat (strict):** Short. Tables and bullets. Exact plan / preview / result only. No extra paragraphs, no recap of these rules, no kit tutorial. The user will not read a wall of text. If they need more, they will ask.

---

## Output style (all commands)

| Rule | What it means |
|---|---|
| **Tables over prose** | Any list of 2+ items → table with columns. Never a wall of bullets. |
| **Bullets over paragraphs** | If not a table, ≤ 3 short bullets. Never a paragraph unless the user asked "explain". |
| **One question at a time** | If you must ask, ask **one** thing with a clear answer format: `yes / no / skip`, `A / B`, or a value. Never a multi-part question list. |
| **Confirmation gates are explicit** | Before create/edit/push/PR: preview → stop → wait for `yes / apply / go / continue`. `Ready: Yes` in a plan is **not** approval to write files. |
| **Report what you did, not what you can do** | After apply: list files changed with a one-line reason each. No feature tour, no "next you could…". |
| **Say what you decided and why** | Every assumption in one line: *"Chose X because `path/file` already does it that way."* If wrong, one word from the user reverts it. |
| **No unsolicited work** | Do not generate tests, docs, refactors, or "helpful" extras. Do them only when the user runs the command for them. |
| **Learn from prior cases** | Before proposing changes, skim [`docs/examples/good-vs-bad.md`](examples/good-vs-bad.md) for a similar situation. |

---

## Efficiency & scope rules (read first)

Rules 0.A–0.H apply to **every** command. They exist to save tokens, cut hallucination, and keep changes tight.

| # | Rule | What it means in practice |
|---|---|---|
| **0.A** | **Changed files only — tests** | `/generate-unit-tests` and `/generate-integration-tests` write tests **only for files in `git diff --name-only {{PR_BASE}}...HEAD`** (or `docs/reports/<TICKET>-test-scope.md`). No tests for untouched code. **Read caps:** unit ≤ 5 prod files; integration ≤ 4. Prefer test-scope file over re-exploring. |
| **0.B** | **Changed files only — coverage** | Coverage check in `/code-review` and `/quality-gate` reports coverage of **changed files only**, not the whole repo. Threshold from `sdlc.config.json` (`coverage_min_pct`, default 80). |
| **0.C** | **Changed files only — run tests** | Run the runner scoped to changed test files (e.g. `vitest run <files>`, `jest <files>`), not the full suite, unless the user explicitly says "run all". |
| **0.D** | **User input is authoritative** | If the user provides a fact, path, correction, or answer in chat, **start from that** — do not re-search to "verify". Cite it back once, then continue. |
| **0.E** | **No duplicate searches (anti-loop)** | Do not repeat a search you already ran in this session. Cache mentally: `manifest read`, `folders listed`, `AGENTS.md read`, `jira read`. If a lookup was inconclusive once, **ask** — do not retry the same query. |
| **0.F** | **Answer questions directly** | If the user asks a plain question mid-command, answer it in 1–3 lines **first**, then resume the command. Do not force them through the command template to get a straight answer. |
| **0.G** | **Anti-hallucination default** | Prefer "I don't have that — is it X or Y?" over inventing. Never fabricate Jira AC, file paths, APIs, coverage numbers, or lint output. Every number in a report must come from a real command run. |
| **0.H** | **Every command declares a benchmark** | Print the **Benchmark** table at the **end of every turn** (including preview/stop / Ready: No). Required even if the command says not to re-read all of `command-rules.md`. **“Stop” never means skip Benchmark** — print Benchmark, then stop. Commands that omit Benchmark are incomplete. |

### Terminal scripts — offer first (token-saving)

Applies to `/quality-gate`, `/commit`, `/push-code`, `/create-pr`, `/sync-context`, `/help`, `/final-report`, `/fix-terminal`, `/generate-unit-tests` Turn 3, `/generate-integration-tests` Turn 3, `/generate-e2e-tests` when the user is only running specs (and any command that only needs a Node/git script).

1. **Kit hook (automatic):** bare `/quality-gate` is **blocked** in `beforeSubmitPrompt` so the model is **not** called (no history tax). The same hook blocks a **run-only** test prompt: `/generate-unit-tests run`, `/generate-integration-tests run tests`, `/generate-e2e-tests execute`. A bare `/generate-unit-tests` (no `run`) still starts the Agent, because that turn writes tests. The hook shows the terminal command. See `.cursor/hooks/token-usage-before-prompt.mjs`.
2. **`yes` runs the script in the hook** (still no model). A pass stops there. A failure prints the script output and stops. The Agent starts only when the user replies `address`, then previews fixes and waits before editing.
3. If they paste output (**`done`**): the hook does not start the model. Reply `address` only when it failed and you want the agent to look.
4. Why: Agent turns re-send chat history (100k–300k+ tokens) even for a 4s script; IDE terminal + hook block = **~0** model tokens for bare gate.

### Benchmark block (required — end of each command)

Print at the very end of every command output. Keep it to these fields only. Do **not** invent token counts or durations (rule 0.G).

Every slash command (including `/analyze-ticket` Turn 1 / Turn 2) uses this **per-command** block. `/final-report` **also** prints a **per-chat** rollup (whole Agent thread). See that command.

**Duration — exact wall clock, never vague.** First action of every command/turn, **before** Jira/files/search:

1. Stamp **Started** with the machine clock **including seconds**. PowerShell: `Get-Date -Format 'yyyy-MM-dd HH:mm:ss'`. POSIX: `date '+%Y-%m-%d %H:%M:%S'`.
2. At Benchmark, stamp **Ended** the same way (seconds required).
3. **Duration** = Ended − Started. Format **`Xm Ys`** with both parts always (examples: `0m 12s`, `1m 05s`, `4m 02s`).
4. Waiting for the user (preview / yes) is **not** included: if you stopped for approval, Duration is only the work **this turn** (stamp Started when that turn begins).
5. **Forbidden Duration values:** `<1m`, `~1m`, `~2 min`, `less than a minute`, round guesses, or blank. If Started was missed → `not measured` (do not invent).
6. If Started and Ended show the **same second**, Duration is `0m 0s` only when that is true — do not round clocks to the minute.

**Model / mode — real model id, never the chat mode word “Agent”.**

1. Prefer the **`model`** field from the token log for this command (printed by `token-usage-summarize --latest`, e.g. `composer-2.5-fast`).
2. Else the **Cursor model picker** label for this turn (e.g. `Composer`, `Claude Sonnet`, `GPT-5`, `Grok`, `Auto`).
3. **Forbidden:** `Agent`, `Chat`, `Ask`, `Edit`, blank, or inventing a name.
4. If neither log nor picker is available → `not shown — check model picker`. Never guess.
5. If the user switched models mid-chat, print the one **this command** used.

**Tokens — three required rows in each command Benchmark (input / output / this command), plus cache rows when printed. Chat total only in `/final-report`.**

| Row | Meaning | Where |
|-----|---------|--------|
| **Tokens (input)** | Prompt / context tokens read for that turn | Per-command Benchmark |
| **Tokens (output)** | Model reply tokens for that turn | Per-command Benchmark |
| **Tokens (this command)** | That turn’s total (`input + output`) | Per-command Benchmark |
| **Tokens (cache read)** | Optional — only when `--latest` prints it (Cursor/Claude). Cache-priced (~10% of fresh price), not fresh. Already included in Input (confirmed: Cursor's `input_tokens` is cache-inclusive) | Per-command Benchmark, right after Tokens rows |
| **Tokens (cache write)** | Optional — only when `--latest` prints it. Costs *more* than fresh (125–200%) the first time. Already included in Input | Per-command Benchmark |
| **— of which never cached** | Optional — `Input − cache read − cache write`. Only this portion was billed at full fresh price | Per-command Benchmark |
| **Tokens (chat total)** | Sum of every measured turn total in the log | **`/final-report` only** (not each Benchmark) |

Paste **every line** `token-usage-summarize.mjs --latest` prints — not just three fixed rows. If it printed cache rows, include them; if it didn't, don't invent them.

**Required before printing Benchmark Tokens rows (do not skip):**

```powershell
node .cursor/hooks/token-usage-summarize.mjs --command /<command-name> --latest
```

1. **MANDATORY, every single turn — no exceptions for turn 2+.** Actually invoke the Shell tool with that exact command at the end of **every** turn (after Ended is stamped), including turn 2, 3, … of a multi-turn command (`/analyze-ticket`, `/cross-repo-ticket`, `/create-sdr`, `/generate-unit-tests`, etc.). Do **not** skip this because "it's probably the same as last turn" or "the log is probably still empty" — that is a guess, not a check. Run it, then look at what it printed.
2. Paste **`| Model / mode |`** (if summarize printed it) and the three **`| Tokens … |`** lines into the Benchmark (**do not** add chat total here).
3. **Never** write `—`, `pending`, `omit`, `omitted`, or invent a number. If summarize printed no `| Tokens … |` lines, leave those rows out of the table entirely.
4. **Never** show raw `TOKEN_USAGE_REPORT` JSON or rely on a blocked-hook banner for Benchmark.
5. If summarize says the log is empty: **omit all Tokens rows** — but this is expected **only on turn 1 of a brand-new chat**. From **turn 2 onward** in the same command, a prior turn's row is almost always already in `log.jsonl` (its `stop` hook fired before this turn began), so an "empty" result on turn 2+ is a **red flag**, not confirmation to omit: re-run the command from the **repo root** (not a subfolder) before accepting that there is nothing to paste. Model still follows the Model rules above. If summarize prints a Copilot enable / hooks note, paste that under Benchmark (still **do not invent** token numbers).
6. Do **not** paste Cursor Usage Summary chat totals as “this command.”
7. **Never** put `Agent` in Model / mode or `<1m` in Duration.

**Important — why a 5s `/quality-gate` can still show ~200k+ Tokens (input):**  
Model tokens ≠ wall-clock work. Even with **0 files read** and “nothing to gate”, Cursor still sends **this chat’s history + rules** as **input** for that turn. The terminal script uses **0** model tokens; the big **input** number is almost always **history tax**. To lower it: shorter chat / plan-file handoff / fresh chat for gate.

**Sanity checks (if either fails, re-run summarize — do not keep the number):**

1. **Tokens (this command)** = **Tokens (input)** + **Tokens (output)** (within rounding)  
2. Numbers must match the log JSON — not a guessed Usage panel figure  
3. For **chat total**, run full summarize only in `/final-report`:
   ```powershell
   node .cursor/hooks/token-usage-summarize.mjs
   ```

```
## Benchmark — /<command-name> [Turn N if multi-turn]
| Metric              | Value |
|---------------------|-------|
| Files read          | <count> |
| Files changed       | <count> (0 if chat-only) |
| Searches run        | <count> |
| Tests generated     | <count> (test commands only) |
| Coverage of changes | <pct> (code-review/gate only) |
| Started             | yyyy-MM-dd HH:mm:ss |
| Ended               | yyyy-MM-dd HH:mm:ss |
| Duration            | Xm Ys  (Ended − Started; e.g. `0m 12s` — never `<1m`) |
| Model / mode        | e.g. `composer-2.5-fast` from summarize / picker — never `Agent` |
| Tokens (input)      | <n from summarize --latest> |
| Tokens (output)     | <n from summarize --latest> |
| Tokens (this command) | <n from summarize --latest> |
```

**Model / mode:** Prefer summarize’s `| Model / mode |` line (from the stop-hook log). Else the Cursor model picker name. **Never** write `Agent`. If unknown: `not shown — check model picker`.

**Per-command minimums:**

| Command | Must include in Benchmark |
|---|---|
| `/analyze-ticket` | Files read · Searches run · Jira/Confluence fetched (yes/no) |
| `/analyze-repo` | Files read · Searches run · Jira fetched (always no) |
| `/refine-analysis` | Files read · Changes vs v1 (count) |
| `/generate-code` | Files changed · Files read |
| `/generate-unit-tests` | Tests generated · Files under test (from diff) |
| `/generate-integration-tests` | Tests generated · Files under test (from diff) |
| `/generate-e2e-tests` | Tests generated · Specs added |
| `/verify-ui` | URLs/stories checked · Cycles run (max 3) |
| `/quality-gate` | Scripts run · Pass/fail count (**from terminal exit codes**; offer script first) |
| `/code-review` | Findings count · Coverage of changed files |
| `/final-report` | Per-chat model/mode · duration · MCP · files changed · commands · token roll-up (hook log and/or Usage paste) |
| `/commit` | Files committed |
| `/push-code` | Commits pushed · Files pushed |
| `/create-pr` | PR URL · Base branch |
| `/update-context` | Files edited · Rule added (one line) |

---


1. **Analyze this repo first** â€” read `{{MANIFEST_FILE}}` (scripts + deps), existing folders, and `AGENTS.md`. Do not assume another repo's stack.
2. **Do not invent** files, tools, tests, configs, runners, or commands that are not in this repo.
3. **Do not answer N/A** (or skip a layer) until you searched and can cite evidence (file path or `{{MANIFEST_FILE}}`).
4. **Do not recommend extra slash commands** unless they apply to **this repo** and **this ticket**. Do not list a command "just in case".
5. If nothing relevant: state what you searched + what's missing + **ask** â€” do not create placeholders, fake implementations, or extra files.
6. **Test commands do not change production code.** If a new test or automation fails against existing app code, **keep the failure**, put it in the report (file, assertion, actual vs expected). Do **not** patch `src/` to go green, weaken the assertion, or `.skip` the test. Fix the **test** only if the test itself is wrong. Developers own the product fix.
7. **Preview â†’ stop â†’ yes â†’ then apply.** Invoking a slash command is **not** permission to change the repo. Before **any** create / edit / commit / push / open PR: print the **Preview** (below) â†’ **stop**. The user can drop, add, or keep items **now**. Resume only after **yes / apply / go / implement**. Do not apply â€œto save a round trip.â€

**Preview (required in chat before apply):**

```
## Preview â€” stopping until you say yes

**Will apply / push / create**
| Item (path or action) | Why |

**Will ignore / skip / leave local**
| Item (path or action) | Why |

Change this list now. After **yes**, I do only the â€œWill applyâ€ rows.
```

`/analyze-ticket` Turn 1, `/analyze-repo`, `/cross-repo-ticket` Turn 1, `/code-review`, `/final-report`, and `/quality-gate` Turn 1 are chat-only â€” they still **stop** after the output (no edits). If the next turn would edit or push, that turn needs this Preview first.
8. **Git.** Do not `git commit`, `git push`, create a branch, or open a PR until the user asked for that step in this chat. Propose the branch/PR first. **`/commit`** drafts the message and stages/commits only after approval. **`/push-code`** analyzes files then pushes the feature branch (no unasked `.md`/kit). **`/create-pr`** opens the Bitbucket PR. None of these commands **merges** `origin/{{PR_BASE}}` or merges the PR.
9. **Push vs PR.** `/push-code`: **analyze files first** (`git diff --name-only {{PR_BASE}}...HEAD`); refuse unasked `.md`, kit/context, reports, coverage, secrets; then fetch + `pull --ff-only` (this branch only) + `git push` (no `--force`). `/create-pr`: branch must already be on origin; create PR **feature branch â†’ {{PR_BASE}}**. Do not `git merge origin/{{PR_BASE}}` in either command. Stop on conflicts / ff-only failure. Do not force-push.
10. **Scaffold / skills.** Do not run `--force` or `--overwrite-agents`. Do not add `-y` to `npx skills` unless the user asked. `--apply --force --confirm-overwrite` refreshes commands and **keeps** `AGENTS.md`.
11. **Answer it yourself first; ask only when you really must.** Do not invent AC, Confluence, APIs, files, or tests â€” but do not stop at the first unknown either. Search **this repo** (similar feature, conventions, tests), **Jira** (description, AC, comments, links), then the **linked** Confluence page. Then: **answered** â†’ use it, cite the path; **assumable** (one option matches this repo's pattern and is cheap to change) â†’ **decide it**, say *â€œAssuming X, because `path` does it that wayâ€*, keep going; **must ask** (not derivable **and** a wrong choice changes behaviour, an API, data, permissions, or security) â†’ ask, then stop. **Ready: No needs a real question** â€” â€œnot fully clearâ€ is not one. Assumptions alone still mean **Ready: Yes**, listed so the user can correct one line.
    - **Ask simply.** Plain English, **one or two** questions max, most important first. Offer the choice (`A or B?`) with **your** recommendation and one reason â€” never â€œplease clarify the requirementsâ€. Say in a few words why you need it and what happens next, then **stop**.
    - **No internal labels in the question.** Do not say `P0`, `[ASSUMED â€” confirm]`, `LIMITED`, or rule numbers to the user. Those are for the plan tables, not the conversation.
12. **Smallest acceptable change.** Plan, code, and tests cover **IN SCOPE in this repo only**. No redundant files, duplicate helpers, unused exports, extra folders, or â€œwhile weâ€™re hereâ€ refactors. Reuse existing paths. If a file already does the job, extend it â€” do not add a parallel copy.
13. **Context is the source of truth.** Re-read root `AGENTS.md` (and folder `AGENTS.md`) at the **start of every command**. Do **not** edit context unless the user ran `/update-context` or you **ask permission** first (lasting rule only â€” never a Jira id). After they say **yes** and context is updated, later commands **must** follow the new `AGENTS.md`, not the old chat.
14. **Cross-repo and Confluence.** Do **not** search Confluence on every ticket. Linked Jira page â†’ fetch that page only. Jira + this repo enough (bug / sustenance with clear AC) â†’ skip search. Search only if Jira is **not enough**. If Jira and a fetched page **contradict**, stop and ask. `/cross-repo-ticket` is plans only; `/generate-code` runs **in the owning repo**. Do not copy SPA files into a DC PR (or the reverse).
15. **Crisp output.** Chat is the plan the user must approve. Give **only** the required template (Preview tables, Scope bullets, gate table, findings `file:line`). No redundant background, no â€œas a reminderâ€, no unused next-command lists. One next step at the end. After **yes**: what changed (paths) + that next step. Stop.
16. **Suggest the next command â€” one line, only when this one finished.** End a **successful** command with a single line: **`Next: /<command>`** + 3â€“8 words why. Use the chain below. Do **not** run it â€” the user types it.
    - **Finished** = the work this command owns is done: analysis accepted, files written, gate green (or explicitly waived), report produced, push/PR done.
    - **Not finished** = stopped for approval, **Ready: No**, **Need from you**, a failed gate, or a blocker. Then the next line is **what you need**, not a command.
    - Suggest **one** command that applies to **this** repo and **this** ticket (rule 4). No â€œoptionsâ€, no full pipeline list. Skip a stage with evidence (e.g. no e2e runner in `{{MANIFEST_FILE}}`) and name the one after it.

**Next-step chain (suggest one):**

| After | Next | Skip when |
|-------|------|-----------|
| `/analyze-ticket` Turn 1 | (none â€” wait for **yes**) | â€” |
| `/analyze-repo` path-only | (none — wait for A/B/C) | They pasted a Jira key → `/analyze-ticket` |
| `/analyze-repo` reading done | `/create-sdr` if they want a design doc | Ticket now → `/analyze-ticket`; else none |
| `/analyze-ticket` Turn 2, **Ready: Yes** | `/generate-code` | Other repos needed â†’ `/cross-repo-ticket` first; architecture needed â†’ `/create-sdr` first |
| `/analyze-ticket` Turn 2, plan wrong | `/refine-analysis` | â€” |
| `/create-sdr` Turn 1 | (none â€” wait for **yes**) | â€” |
| `/create-sdr` Turn 2 | `/analyze-ticket` or `/generate-code` | Architecture not ready â†’ say what is needed |
| `/cross-repo-ticket` Turn 2 | `/generate-code` **in the owning repo** | â€” |
| `/refine-analysis` | `/generate-code` | Still Ready: No â†’ say what is needed |
| `/generate-code` | `/generate-unit-tests` | No hooks/utils changed â†’ `/generate-integration-tests` |
| `/generate-unit-tests` | `/generate-integration-tests` | No component/provider changed â†’ `/quality-gate` |
| `/generate-integration-tests` | `/generate-e2e-tests` | No e2e runner in `{{MANIFEST_FILE}}` â†’ `/quality-gate` |
| `/generate-e2e-tests` | `/verify-ui` | No UI in this repo â†’ `/quality-gate` |
| `/verify-ui` | `/quality-gate` | â€” |
| `/quality-gate` **fail** (or a test run fails) | `/fix-terminal` | User already knows the fix and will edit directly |
| `/fix-terminal` Turn 2 (fix applied) | Re-run the original script (`/quality-gate yes` or the test command) | â€” |
| `/quality-gate` **pass** (or waived) | `/code-review` | â€” |
| `/code-review` | `/final-report` | â€” |
| `/final-report` | `/commit` | Already committed â†’ `/push-code` |
| `/commit` | `/push-code` | â€” |
| `/push-code` | `/create-pr` | â€” |
| `/create-pr` | `/address-review` when reviewers comment | â€” |
| `/address-review` fixes applied | `/push-code` | â€” |
| `/update-context` | the command they were running | â€” |
| `/generate-code` result over-scoped / wrong | `/rollback-last` | â€” |
| Kit templates out of date (this repo) | `/sync-context` | â€” |
| Kit templates out of date (fleet) | `/sync-context-all` | â€” |
| Lost / need overview | `/help` (read-only, no gate, no follow-up) | â€” |

**Analysis-only (chat is the output â€” still no product code):** `/analyze-ticket`, `/analyze-repo`, `/cross-repo-ticket`, `/refine-analysis`, `/code-review`, `/final-report` (write `docs/reports/` only if the user asks to save, except as noted). **Exceptions that must write docs:** `/analyze-ticket` Turn 2 **Ready: Yes** → `docs/reports/<TICKET>-plan.md`; `/create-sdr` Turn 2 → `docs/architecture/<TICKET>-sdr.md` **and** `.pdf` (via `md-to-pdf.mjs`). `/quality-gate` Turn 1 runs scripts and reports â€” still **no product file edits**.

**Two-turn reading (still no product code):** `/analyze-ticket` Turn 1 = Jira **headline + description** + **this repo** (real paths) + **type** + **Repos** table (`this repo enough` or **named** remotes + evidence from Jira/AGENTS). Confluence only if Jira is not enough. A pasted headline and description is enough: do not fetch Jira again. If still blocked: **ask**, **stop**. **Confirm** before Turn 2. No false AC, no invented files or remotes. **Turn 2** = Scope + **Files to change** table (Repo | File | Change | Why) + plan after **yes**, then save the plan file. `/refine-analysis` if the plan is wrong (overwrite the same plan file).

**Fresh chat vs tokens:** Long threads re-send history every turn (large `input_tokens`). Prefer: finish analyze → plan file saved → **new chat** → `/generate-code` reads `docs/reports/<TICKET>-plan.md` only. Do **not** re-run full Jira/repo exploration when that file exists.

**Files to change (Turn 2 of `/analyze-ticket` and `/cross-repo-ticket`):** every proposed file is listed with **which repo owns it**, the change (edit / new / test), and why. **This** repo: paths that exist. **Dependent** repos: **suggested only** â€” no edit, and `folder not open â€” confirm path` if it is not in the workspace. Both commands are **chat only**: nothing is created or edited until `/generate-code` runs **in the owning repo** after that repo is **Ready: Yes** and the user says yes there.

**Must stop for approval:** Print the **Preview** (will apply vs will ignore), then wait. `/analyze-ticket` Turn 1, `/analyze-repo` (intent or reading), `/create-sdr` Turn 1, `/cross-repo-ticket` Turn 1, `/generate-code`, `/generate-unit-tests`, `/generate-integration-tests`, `/generate-e2e-tests`, `/quality-gate` (if any check failed â€” propose fixes, wait; continue despite fail **only** on explicit waive), `/update-context`, `/push-code`, `/create-pr`, `/address-review`. Also stop before: new git branch, commit, push, Bitbucket PR, scaffold `--force`, `npx skills -y`. The user may change the Preview list **before** yes. Reviewer comments and suggested patches can be **wrong** â€” classify first, then wait.

**Reports:** only actual results from this run. Omit unmeasured metrics. For tokens: use `.cursor/token-usage/log.jsonl` via `token-usage-summarize.mjs`, or a count the host UI showed — never invent. See [testing/token-usage.md](testing/token-usage.md). No sample charts or placeholder tables. If the user asks to save, write markdown under `docs/reports/`. `/quality-gate` before `/code-review` (separate commands). `/final-report` runs **after** `/code-review` and includes that review’s findings — do not paste the code-review checklist; omit the review section if `/code-review` was not run.

**Wrong:** long essays, recap of command-rules, or extra â€œcontextâ€ the user did not ask for.  
**Wrong:** invent Playwright because "every app needs e2e".  
**Wrong:** `/quality-gate` â†’ fail and start editing **or** continue to `/code-review` in the same turn.  
**Wrong:** treat â€œyesâ€ or running `/code-review` as a waive of a failed gate.  
**Wrong:** invent Prettier, `sonar-scanner`, Veracode, or a format script that is not in `{{MANIFEST_FILE}}`.  
**Wrong:** run lint/test/build inside `/code-review` instead of `/quality-gate`.  
**Wrong:** reply "N/A" or "run `/generate-e2e-tests`" before opening `{{MANIFEST_FILE}}`.  
**Wrong:** rewrite production so a new test passes.  
**Wrong:** `/address-review` â†’ classify and start editing in the same turn.  
**Wrong:** `/analyze-ticket` or `/cross-repo-ticket` â†’ Scope contract + implementation plan in the first response.  
**Wrong:** `/cross-repo-ticket` edits a file in any open folder, or plans paths for a repo that is not in the workspace.  
**Wrong:** `/analyze-ticket` runs `/cross-repo-ticket` on its own, or plans files in a repo that is not cloned.  
**Wrong:** suggest a next command after a **failed** gate, a **Ready: No**, or a turn that stopped for approval.  
**Wrong:** end with three or four â€œyou could also runâ€¦â€ commands instead of one.  
**Right:** `Next: /generate-unit-tests` â€” hook changed in this ticket. (Then stop.)  
**Right:** â€œ`job-dc` is open â†’ run `/cross-repo-ticket`?â€ / â€œ`question-service` is not cloned â€” clone it, add the folder, then run it.â€  
**Right:** Turn 2 **Files to change** table: owning repo + path + edit/new/test + why; dependent repos marked **suggested**; nothing applied until `/generate-code` there.  
**Wrong:** invent Confluence / PRD / SDR when search found nothing useful.  
**Wrong:** invent extra ticket types (treat Story / new feature / enhancement as one **Story** bucket).  
**Wrong:** search Confluence on every ticket (bug / sustenance when Jira is enough).  
**Wrong:** crawl a Confluence space because the Jira has no link.  
**Wrong:** plan or code while a real must-ask question is unanswered (ask; stop).  
**Wrong:** `Ready: No â€” need more info` without searching this repo / Jira comments / the linked page first.  
**Wrong:** a blocking question with no suggested answer, or one an existing file already answers.  
**Wrong:** talking to the user in internal labels (`P0`, `[ASSUMED â€” confirm]`), or asking five questions at once.  
**Right:** â€œAssuming the empty state reuses `EmptyState` â€” `src/components/CandidateList` already does. Ready: Yes.â€  
**Right:** â€œShould an expired link show the error page or redirect to login? I'd redirect (`src/routes/session.ts` does). Tell me which and I'll continue.â€  
**Wrong:** extra files, duplicate utils, or a second helper that already exists in this repo.  
**Wrong:** `/update-context` (or edit `AGENTS.md`) without asking; or ignore updated `AGENTS.md` on the next command.  
**Wrong:** `/cross-repo-ticket` â†’ generate mixed code for two remotes in one checkout.  
**Wrong:** treat a generic Confluence space page as this ticketâ€™s spec.  
**Wrong:** apply a Bitbucket suggested patch without checking it against this repo.  
**Wrong:** `git commit` / `git push` / open a PR / edit files in the same turn as the Preview.  
**Wrong:** `/create-pr` merges `origin/{{PR_BASE}}` or merges the PR.  
**Wrong:** `/create-pr` when the feature branch is not on origin (use `/push-code` first).  
**Wrong:** `/create-pr` or `/push-code` while checked out on `{{PR_BASE}}`.  
**Wrong:** `/push-code` of unasked `.md`, kit/context, reports, coverage, or mixed kit+ticket.  
**Wrong:** scaffold `--force` without `--confirm-overwrite`, or `--overwrite-agents` on a rich `AGENTS.md`.  
**Right:** Preview two tables + â€œReply yes or change the list.â€ Stop.  
**Right:** "Checked `{{MANIFEST_FILE}}` â€” no playwright/cypress. No `test/` or `e2e/`. Stop and ask."  
**Right:** `/quality-gate` â€” re-read `{{MANIFEST_FILE}}`; table of pass/fail; **stop** if fail; **fix** after yes, or **continue despite fail** only if they say so explicitly. Sonar = CI, not an invented CLI.  
**Right:** `/code-review` is findings only after the gate passed **or** an explicit waive.  
**Right:** test failed at `CandidateListContext.tsx` â€” report it; leave the failing test.  
**Right:** comment table (valid / invalid / partial) â†’ stop â†’ wait for yes â†’ then one pass.  
**Wrong:** false analysis â€” extra AC, guessed files, or a second repo that Jira/this repo did not name.  
**Right:** `/analyze-ticket` Turn 1: Type + headline/description facts + repo paths + **Repos** table (`this repo enough` or named remotes + evidence) â†’ confirm â†’ stop.  
**Right:** bug with clear AC â†’ `Confluence: skipped (Jira enough)`.  
**Right:** â€œNeed from you: which Confluence page / confirm LIMITED host SPA. Stopping.â€  
**Right:** one existing hook extended; no new unused file.  
**Right:** lasting convention found â†’ ask â€œRun `/update-context`?â€ â†’ after yes, re-read `AGENTS.md` before `/generate-code`.  
**Right:** Preview tables (will apply vs will ignore) â†’ user changes the list â†’ **yes** â†’ then apply.  
**Right:** `/push-code` lists every file in the commits, refuses kit/md/junk, then fetches and pushes this feature branch only; `/create-pr` opens feature branch â†’ `{{PR_BASE}}` without merging.

**Git sync (`/push-code` only â€” no merge of {{PR_BASE}}):**

1. **Analyze first.** `git status`, `git diff --name-only {{PR_BASE}}...HEAD`, `git log origin/{{PR_BASE}}..HEAD`. Classify each path.  
2. **Do not push** unasked `.md` (AGENTS, commands, kit docs), `.scaffold-ai-context/`, reports, coverage, secrets, or mixed kit+ticket. If those are already committed, **stop** â€” propose a ticket-only branch.  
3. Current branch is **not** `{{PR_BASE}}`.  
4. HARD GATE: **Will push** table + **Will ignore** table + commits + exact `git push` â†’ stop until yes. User may drop files from the push list **now**.  
5. `git fetch origin`  
6. If this branch already exists on the remote: `git pull --ff-only`. If that fails, **stop** â€” do not rebase/force.  
7. Do **not** `git merge origin/{{PR_BASE}}`.  
8. `git push -u origin HEAD` (no `--force`).  
9. `/create-pr` is a **separate** command. It creates the Bitbucket PR; it does not push and does not merge.

**Cross-repo:** If this ticket needs other Git repos, name them from Jira/AGENTS/this repo â€” do **not** invent them. Give each a **Local status** â€” **open** (offer `/cross-repo-ticket`; the **user** runs it), **on disk** (ask them to add the folder), **not cloned** (ask them to clone first, then add). `/analyze-ticket` never starts `/cross-repo-ticket` by itself. A repo that is not open gets **no** planned files. If the user says the suggested repo is wrong, their name wins: update the table and stop again. One Bitbucket PR cannot span two remotes.

---

## Slash command discipline (hard gate)

Applies to **every** `/command` invocation. Freehand chat (no leading `/`) is unaffected.

**Rule 1 — Load the command file, or stop.**
When the user types `/<name>`, the assistant MUST first confirm the matching command file exists in the target repo:

- Copilot: `<repo>/.github/prompts/<name>.prompt.md`
- Cursor:  `<repo>/.cursor/commands/<name>.md`
- Claude:  `<repo>/.claude/commands/<name>.md`

If **none** of those files exist for the invoked command → **do not answer freehand**. Reply exactly:

```
Cannot run /<name> — command file missing in <repo>.
Fix: /setup-context <repo>
Then re-run: /<name> <original args>
```

Then stop and wait.

**Rule 2 — Follow the file exactly.**
If the file exists, follow it literally (Turn 1 / Turn 2 / gates / stop points). No skipping turns, no improvising an "improved" version.

**Rule 3 — Missing context → point to `/setup-context`.**
If the file exists but referenced context (`AGENTS.md`, `docs/command-rules.md`, `sdlc.config.json`) is missing, tell the user and offer `/setup-context` — do not silently fill gaps.

**Rule 4 — Target repo is explicit or current.**
`/command <repo-path> ...` → use that path. No path → use the workspace root or the folder the user is `cd`'d into. Never guess a sibling repo.

**Rule 5 — Never hardcode the kit location.**
The `ai-kit` folder can live anywhere. Resolve in this order:

1. `$env:AI_KIT_PATH` (or `$AI_KIT_PATH` on POSIX)
2. `.ai-kit.json` in the target repo root, then walk up parent folders, key `kitPath`
3. Sibling scan: look in the parent of the target repo for a folder containing `context-kit/scaffold/scaffold-ai-context.mjs`
4. If none found → **ask the user** with a plain question (paste path, or `clone` to fetch it). Do **not** assume `C:\ICIMS\ai-kit` or any other absolute path.

Once resolved, offer to persist it (`.ai-kit.json` or env var) so the question is asked only once.
