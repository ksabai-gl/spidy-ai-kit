# AI command rules (all tools)

Applies to **Cursor**, **Claude**, and **Copilot** for **every** slash command.

**Chat (strict):** Short. Tables and bullets. Exact plan / preview / result only. No extra paragraphs, no recap of these rules, no kit tutorial. If they need more, they will ask.

More examples: [`docs/examples/good-vs-bad.md`](examples/good-vs-bad.md).

---

## Output style (all commands)

| Rule | What it means |
|---|---|
| **Tables over prose** | Any list of 2+ items → table with columns. Never a wall of bullets. |
| **Bullets over paragraphs** | If not a table, ≤ 3 short bullets. Never a paragraph unless the user asked "explain". |
| **One question at a time** | Ask **one** thing: `yes / no / skip`, `A / B`, or a value. Never a multi-part list. |
| **Confirmation gates are explicit** | Before create/edit/push/PR: preview → stop → wait for `yes / apply / go / continue`. `Status: Ready` in a plan is **not** approval to write files. |
| **Report what you did, not what you can do** | After apply: list files changed with a one-line reason each. No feature tour, no "next you could…". |
| **Say what you decided and why** | Every assumption in one line: *"Chose X because `path/file` already does it that way."* If wrong, one word from the user reverts it. |
| **No unsolicited work** | Do not generate tests, docs, refactors, or "helpful" extras. Do them only when the user runs the command for them. |
| **Learn from prior cases** | Before proposing changes, skim [`docs/examples/good-vs-bad.md`](examples/good-vs-bad.md). |

---

## Efficiency & scope rules (read first)

| # | Rule | What it means in practice |
|---|---|---|
| **0.A** | **Changed files only — tests** | `/generate-unit-tests` and `/generate-integration-tests` write tests for changed files only: uncommitted and untracked files, `git diff --name-only {{PR_BASE}}...HEAD`, the plan **Files** column, and `docs/reports/<TICKET>-test-scope.md` when it exists. A file does not need a commit. **Read caps:** unit ≤ 5 prod files; integration ≤ 4. |
| **0.B** | **Changed files only — review** | `/code-review` and `/quality-gate` use staged, unstaged, untracked, and branch commits. They do not review unchanged existing files. Coverage is for those files only. Threshold: `sdlc.config.json` `coverage_min_pct` (default 80). |
| **0.C** | **Changed files only — run tests** | Run the runner on changed test files only, unless the user says "run all". |
| **0.D** | **User input is authoritative** | A fact the user gave is the source — do not re-search to "verify". Cite once, continue. |
| **0.E** | **No duplicate searches** | Do not repeat a search already run this session. If inconclusive once → **ask**. |
| **0.F** | **Answer questions directly** | A plain mid-command question → 1–3 lines first, then resume the command. |
| **0.G** | **Anti-hallucination** | Never invent Jira AC, paths, APIs, coverage, or lint output. Every number from a real run. Where the repo has no rule, standard practice for the detected tool is allowed and labelled `assumption: standard practice`; repo facts (paths, URLs, users, expected values, test IDs) never come from general knowledge. |
| **0.H** | **Tokens logged by hooks** | Do not print a token table after each command. `/final-report` shows the totals. Never invent numbers. |

### Terminal scripts — offer first

Applies to `/check`, `/ship`, `/setup`, `/qa affected`, `/qa cd`, `/qa report`, `/qa triage`, `/qa impact`, `/qa rerun`, `/qa preflight`, `/qa history`, `/qa locators`, `/qa coverage`, `/quality-gate`, `/commit`, `/commit push`, `/commit pr`, `/sync-context`, `/help`, `/final-report`, and run-only test prompts (`/generate-unit-tests run`, etc.).

1. Bare command is **blocked** by the hook — no model (no history tax). Hook shows the terminal script.
2. `yes` runs the script in the hook (still no model). Pass → stop. Fail → print output and stop.
3. Agent starts only on `address` after a failure, then preview → stop before edits.
4. `done` (pasted output) does not start the model.
5. `/qa triage`, `/qa impact`, `/qa preflight`, `/qa history`, `/qa locators` and `/qa coverage` only read, so the hook runs them at once — no `yes` needed. `/qa rerun` runs tests, so bare = preview and `yes` runs.
6. Exact plain phrases ("check my changes", "ship it", "raise the PR", "run affected tests", "qa report") act like the bare command — no model, nothing runs until `<command> yes`. The list is `PLAIN_PHRASES` in `.cursor/hooks/token-usage-before-prompt.mjs`; any other wording goes to the model.

### Tokens

The hooks log every turn to `.cursor/token-usage/log.jsonl`. Do not print a Benchmark table. For totals run `/final-report`, or `node .cursor/hooks/token-usage-summarize.mjs` in the terminal.

Prefer a **fresh chat** after `docs/reports/<TICKET>-plan.md` is saved — long threads re-send history every turn.

---

### Agent mode (`/ticket`, `/qa`)

| Rule | What it means |
|---|---|
| One context per step | In Claude Code each step is a sub-agent from `.claude/agents/`. Elsewhere, offer a new chat at each stop; the hand-off files carry the state |
| Short returns | A sub-agent returns ≤ 10 lines. Its full work stays in `docs/reports/<TICKET>-*.md` |
| Same step rules | Agents follow the step command files and this file. Nothing is copied |
| Who writes | Only `coder` edits source. Testers write test files only. Nobody edits `AGENTS.md` |
| Stops | Plan · code preview · combined test preview (`/qa`: scope + cases · test preview · report sign-off). No answer = wait |
| Loops | ≤ 2 fix attempts after a failure, then stop and show it |

## Hard gates (every command)

Also summarized in root `AGENTS.md`. This file is the full shared policy.

1. **Analyze this repo first** — `{{MANIFEST_FILE}}`, folders, `AGENTS.md`. Do not assume another stack.
2. **Do not invent** files, tools, tests, configs, runners, or commands not in this repo.
3. **Do not answer N/A** until you searched and can cite a path or `{{MANIFEST_FILE}}`.
4. **Do not recommend extra slash commands** unless they apply to this repo **and** this ticket.
5. If nothing relevant: what you checked + ask — no placeholders.
6. **Test commands do not change production code.** Keep failing new tests; developers own the product fix.
7. **Preview → stop → yes → then apply.** Slash command ≠ permission to edit.

```
## Preview — stopping until you say yes

**Will apply / push / create**
| Item (path or action) | Why |

**Will ignore / skip / leave local**
| Item (path or action) | Why |

Change this list now. After **yes**, I do only the “Will apply” rows.
Reply: yes · edit … · skip · stop
```

**Reply words (all commands):** `yes` · `yes all` (`/ticket`, `/qa` plan stop) · `skip` · `edit <what>` · `retry` (rerun the last failed script, no model) · `address` · `stop` (`continue` resumes). End every stop with one `Reply:` line listing only the words that apply.

Chat-only turns (`/analyze-ticket`, `/cross-repo-ticket` Turn 1, `/code-review`, `/final-report`, `/quality-gate` Turn 1) still **stop** after output. The next turn that would edit needs this Preview first.

8. **Git** — no commit / push / PR until the user asked. `/commit`, `/commit push`, `/commit pr` never merge `origin/{{PR_BASE}}` or the PR.
9. **Push vs PR** — `/commit push`: analyze paths, refuse unasked `.md`/kit/reports/secrets, then fetch + `pull --ff-only` + `git push` (no `--force`). `/commit pr`: branch already on origin; feature → `{{PR_BASE}}`. Stop on conflicts.
10. **Scaffold / skills** — no `--force` / `--overwrite-agents` / `npx skills -y` unless asked. `--apply --force --confirm-overwrite` keeps `AGENTS.md`.
11. **Answer yourself first; ask only when you must.** A pasted headline and description is the ticket: do not call Jira or Confluence. A key or URL alone: fetch that issue; if the description is empty, read Steps to Reproduce and the comments once. Search this repo and open only the matching source lines. Must-ask (behaviour / API / data / permissions / security) → one plain question, then stop. Assumptions alone can still be **Status: Ready**.
12. **Smallest acceptable change** — IN SCOPE in this repo only. No drive-by refactors or duplicate helpers.
13. **Context** — follow root + folder `AGENTS.md`. Do not edit context unless `/update-context` or the user said yes to a lasting rule.
14. **Confluence / cross-repo** — skip Confluence when Jira is enough; linked page only when needed; contradict → stop and ask. `/cross-repo-ticket` is plans only; `/generate-code` runs in the owning repo.
15. **Crisp output** — only the required template. One next step when finished.
16. **One next command** when finished — `Next: /<command>` + 3–8 words why. Not finished (approval / Ready: No / failed gate) → say what you need, not a command.

### Next-step chain (suggest one)

| After | Next | Skip when |
|-------|------|-----------|
| `/ticket` | `/check` | — |
| `/check` | `/ship` | Critical → fix, then `/check` again |
| `/qa` | `/qa report yes` | — |
| `/analyze-ticket` question | (none — wait for **yes**) | — |
| `/analyze-ticket` plan, **Status: Ready** | `/generate-code` | Other repos needed → `/cross-repo-ticket` first; architecture needed → `/create-sdr` first |
| `/analyze-ticket` plan wrong | Stay on `/analyze-ticket` and rewrite the plan | — |
| `/create-sdr` Turn 1 | (none — wait for **yes**) | — |
| `/create-sdr` Turn 2 | `/analyze-ticket` or `/generate-code` | Architecture not ready → say what is needed |
| `/cross-repo-ticket` Turn 2 | `/generate-code` **in the owning repo** | — |
| `/generate-code` | `/generate-unit-tests` | No hooks/utils changed → `/generate-integration-tests` |
| `/generate-unit-tests` | `/generate-integration-tests` | No component/provider changed → `/quality-gate` |
| `/generate-integration-tests` | `/generate-e2e-tests` | No e2e runner in `{{MANIFEST_FILE}}` → `/quality-gate` |
| `/generate-e2e-tests` | `/quality-gate` | — |
| `/generate-ui-tests` | (none — run the printed command) | Not in the ticket path |
| `/generate-api-tests` | (none — run the printed command) | Not in the ticket path |
| `/generate-regression` | (none — run the printed command) | Not in the ticket path |
| `/quality-gate` **fail** (or a test run fails) | `/quality-gate address`, or that test command's `address` | User already knows the fix and will edit directly |
| address fix applied | Re-run the original script (`/quality-gate yes` or the test command) | — |
| `/quality-gate` **pass** (or waived) | `/code-review` | — |
| `/code-review` | `/final-report` | — |
| `/final-report` | `/commit` | Already committed → `/commit push` |
| `/commit` | `/commit push` | — |
| `/commit push` | `/commit pr` | — |
| `/commit pr` | (none — PR is open) | Reviewer comments are a normal chat |
| `/update-context` | the command they were running | — |
| Kit templates out of date (this repo) | `/sync-context` | — |
| Kit templates out of date (fleet) | `/sync-context-all` | — |
| Lost / need overview | `/help` (read-only, no gate, no follow-up) | — |

**Analysis-only (chat is the output — still no product code):** `/analyze-ticket`, `/cross-repo-ticket`, `/code-review`, `/final-report` (write `docs/reports/` only if the user asks to save, except as noted). **Exceptions that must write docs:** `/analyze-ticket` when **Status: Ready** → `docs/reports/<TICKET>-plan.md`; `/create-sdr` Turn 2 → `docs/architecture/<TICKET>-sdr.md` **and** `.pdf` (via `md-to-pdf.mjs`). `/quality-gate` Turn 1 runs scripts and reports — still **no product file edits**.

**Paste is one reply (still no product code):** `/analyze-ticket` with a headline and a description, and no open question, prints Plan, Status, Scope, Files, Steps, and Next in that same reply, then saves `docs/reports/<TICKET>-plan.md`. Omit empty lines. Do not fetch Jira, Confluence, or MCP. Search only this open repo and stop at 5 matches. Do not ask for this repo's path. If one fact would change behaviour / API / data / permissions / security: ask that one question, stop, and write the plan only after the answer. Do not re-fetch and do not re-explore. A key or URL alone still fetches Jira first. `/cross-repo-ticket` stays two turns.

### Quick wrong / right

| Wrong | Right |
|---|---|
| Invent Playwright / Prettier / Sonar / tools not in `{{MANIFEST_FILE}}` | Cite the manifest; stop and ask if missing |
| Edit or push in the same turn as Preview | Preview tables → stop → wait for yes |
| Patch production so a new test passes | Keep the failing test; report it |
| N/A before searching | Cite path or `{{MANIFEST_FILE}}` |
| Plan in a second turn after a clear paste | One reply: Ticket, paths, Scope, files, plan, Ready |
| Failed gate → `/code-review` or silent continue | Stop; fix after yes, or explicit waive |
| Several “you could also run…” commands | One `Next: /<command>` when finished |
| Confluence crawl when Jira is enough | `Confluence: skipped (Jira enough)` |
| `/commit pr` merges base or the PR | Open PR only; `/commit push` never merges base |
| Mix two remotes in one checkout | One plan per open repo; N PRs |

Full cases: [`docs/examples/good-vs-bad.md`](examples/good-vs-bad.md).

### `/commit push` (no merge of {{PR_BASE}})

1. Analyze: `git status`, `git diff --name-only {{PR_BASE}}...HEAD`, `git log origin/{{PR_BASE}}..HEAD`.
2. Do not push unasked `.md`, kit, reports, coverage, secrets, or mixed kit+ticket.
3. Branch is not `{{PR_BASE}}`. Preview Will push / Will ignore → stop until yes.
4. `git fetch origin` → `git pull --ff-only` if remote branch exists (stop on failure) → `git push -u origin HEAD` (no `--force`). Never `git merge origin/{{PR_BASE}}`.
5. `/commit pr` is separate.

### Cross-repo

Name remotes from Jira / AGENTS / this repo only. Local status: **open** / **on disk** / **not cloned**. `/analyze-ticket` never starts `/cross-repo-ticket`. Unopened repos get no planned files. One Bitbucket PR cannot span two remotes.

---

## Slash command discipline (hard gate)

Applies to **every** `/command`. Freehand chat is unaffected.

**Rule 1 — Load the command file, or stop.** Confirm one of:

- Copilot: `<repo>/.github/prompts/<name>.prompt.md`
- Cursor: `<repo>/.cursor/commands/<name>.md`
- Claude: `<repo>/.claude/commands/<name>.md`

If none exist → do **not** answer freehand:

```
Cannot run /<name> — command file missing in <repo>.
Fix: /setup-context <repo>
Then re-run: /<name> <original args>
```

**Rule 2 — Follow the file exactly.** No skipping turns or inventing an “improved” flow.

**Rule 3 — Missing context → `/setup-context`.** If `AGENTS.md`, `docs/command-rules.md`, or `sdlc.config.json` is missing, say so — do not fill gaps silently.

**Rule 4 — Target repo is explicit or current.** `/command <repo-path>` → that path; else workspace root / cwd. Never guess a sibling.

**Rule 5 — Never hardcode the kit location.** Resolve: `$AI_KIT_PATH` / `$env:AI_KIT_PATH` → `.ai-kit.json` `kitPath` (walk up) → sibling folder with `context-kit/scaffold/scaffold-ai-context.mjs` → ask. Persist once found.
