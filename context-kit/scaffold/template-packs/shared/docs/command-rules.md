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
| **Confirmation gates are explicit** | Before create/edit/push/PR: preview → stop → wait for `yes / apply / go / continue`. `Ready: Yes` in a plan is **not** approval to write files. |
| **Report what you did, not what you can do** | After apply: list files changed with a one-line reason each. No feature tour, no "next you could…". |
| **Say what you decided and why** | Every assumption in one line: *"Chose X because `path/file` already does it that way."* If wrong, one word from the user reverts it. |
| **No unsolicited work** | Do not generate tests, docs, refactors, or "helpful" extras. Do them only when the user runs the command for them. |
| **Learn from prior cases** | Before proposing changes, skim [`docs/examples/good-vs-bad.md`](examples/good-vs-bad.md). |

---

## Efficiency & scope rules (read first)

| # | Rule | What it means in practice |
|---|---|---|
| **0.A** | **Changed files only — tests** | `/generate-unit-tests` and `/generate-integration-tests` write tests **only for files in `git diff --name-only {{PR_BASE}}...HEAD`** (or `docs/reports/<TICKET>-test-scope.md`). **Read caps:** unit ≤ 5 prod files; integration ≤ 4. Prefer test-scope file over re-exploring. |
| **0.B** | **Changed files only — coverage** | `/code-review` and `/quality-gate` report coverage of **changed files only**. Threshold: `sdlc.config.json` `coverage_min_pct` (default 80). |
| **0.C** | **Changed files only — run tests** | Run the runner on changed test files only, unless the user says "run all". |
| **0.D** | **User input is authoritative** | A fact the user gave is the source — do not re-search to "verify". Cite once, continue. |
| **0.E** | **No duplicate searches** | Do not repeat a search already run this session. If inconclusive once → **ask**. |
| **0.F** | **Answer questions directly** | A plain mid-command question → 1–3 lines first, then resume the command. |
| **0.G** | **Anti-hallucination** | Never invent Jira AC, paths, APIs, coverage, or lint output. Every number from a real run. |
| **0.H** | **Benchmark every turn** | Print the **Benchmark** table at the **end of every turn** (including preview/stop / Ready: No). “Stop” never means skip Benchmark. |

### Terminal scripts — offer first

Applies to `/quality-gate`, `/commit`, `/push-code`, `/create-pr`, `/sync-context`, `/help`, `/final-report`, `/fix-terminal`, and run-only test prompts (`/generate-unit-tests run`, etc.).

1. Bare command is **blocked** by the hook — no model (no history tax). Hook shows the terminal script.
2. `yes` runs the script in the hook (still no model). Pass → stop. Fail → print output and stop.
3. Agent starts only on `address` after a failure, then preview → stop before edits.
4. `done` (pasted output) does not start the model.

### Benchmark (end of every turn)

End every command with the rows from:

`node .cursor/hooks/token-usage-summarize.mjs --command /<name> --latest`

Paste only the rows it prints (model, input, output, this command, and cache rows when the script prints them). If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers. `/final-report` may also run the script without `--latest` for the chat total.

Prefer a **fresh chat** after `docs/reports/<TICKET>-plan.md` is saved — long threads re-send history every turn.

---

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
```

Chat-only turns (`/analyze-ticket` Turn 1, `/analyze-repo`, `/cross-repo-ticket` Turn 1, `/code-review`, `/final-report`, `/quality-gate` Turn 1) still **stop** after output. The next turn that would edit needs this Preview first.

8. **Git** — no commit / push / PR until the user asked. `/commit`, `/push-code`, `/create-pr` never merge `origin/{{PR_BASE}}` or the PR.
9. **Push vs PR** — `/push-code`: analyze paths, refuse unasked `.md`/kit/reports/secrets, then fetch + `pull --ff-only` + `git push` (no `--force`). `/create-pr`: branch already on origin; feature → `{{PR_BASE}}`. Stop on conflicts.
10. **Scaffold / skills** — no `--force` / `--overwrite-agents` / `npx skills -y` unless asked. `--apply --force --confirm-overwrite` keeps `AGENTS.md`.
11. **Answer yourself first; ask only when you must.** A pasted headline and description is the ticket: do not call Jira or Confluence. A key or URL alone: fetch that issue; if the description is empty, read Steps to Reproduce and the comments once. Search this repo and open only the matching source lines. Must-ask (behaviour / API / data / permissions / security) → one plain question, then stop. Assumptions alone can still be **Ready: Yes**.
12. **Smallest acceptable change** — IN SCOPE in this repo only. No drive-by refactors or duplicate helpers.
13. **Context** — follow root + folder `AGENTS.md`. Do not edit context unless `/update-context` or the user said yes to a lasting rule.
14. **Confluence / cross-repo** — skip Confluence when Jira is enough; linked page only when needed; contradict → stop and ask. `/cross-repo-ticket` is plans only; `/generate-code` runs in the owning repo.
15. **Crisp output** — only the required template. One next step when finished.
16. **One next command** when finished — `Next: /<command>` + 3–8 words why. Not finished (approval / Ready: No / failed gate) → say what you need, not a command.

### Next-step chain (suggest one)

| After | Next | Skip when |
|-------|------|-----------|
| `/analyze-ticket` question | (none â€” wait for **yes**) | â€” |
| `/analyze-repo` path-only | (none — wait for A/B/C) | They pasted a Jira key → `/analyze-ticket` |
| `/analyze-repo` reading done | `/create-sdr` if they want a design doc | Ticket now → `/analyze-ticket`; else none |
| `/analyze-ticket` plan, **Ready: Yes** | `/generate-code` | Other repos needed â†’ `/cross-repo-ticket` first; architecture needed â†’ `/create-sdr` first |
| `/analyze-ticket` plan wrong | `/refine-analysis` | â€” |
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

**Analysis-only (chat is the output â€” still no product code):** `/analyze-ticket`, `/analyze-repo`, `/cross-repo-ticket`, `/refine-analysis`, `/code-review`, `/final-report` (write `docs/reports/` only if the user asks to save, except as noted). **Exceptions that must write docs:** `/analyze-ticket` when **Ready: Yes** → `docs/reports/<TICKET>-plan.md`; `/create-sdr` Turn 2 → `docs/architecture/<TICKET>-sdr.md` **and** `.pdf` (via `md-to-pdf.mjs`). `/quality-gate` Turn 1 runs scripts and reports â€” still **no product file edits**.

**Paste is one reply (still no product code):** `/analyze-ticket` with a headline and a description, and no open question, prints Ticket, paths, Scope, Files to change, plan, and Ready in that same reply, then saves `docs/reports/<TICKET>-plan.md`. Do not fetch Jira, Confluence, or MCP. Search only this open repo and stop at 5 matches. Do not ask for this repo's path. If one fact would change behaviour / API / data / permissions / security: ask that one question, stop, and write the plan only after the answer. Do not re-fetch and do not re-explore. A key or URL alone still fetches Jira first. `/cross-repo-ticket` stays two turns.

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
| `/create-pr` merges base or the PR | Open PR only; `/push-code` never merges base |
| Mix two remotes in one checkout | One plan per open repo; N PRs |

Full cases: [`docs/examples/good-vs-bad.md`](examples/good-vs-bad.md).

### `/push-code` (no merge of {{PR_BASE}})

1. Analyze: `git status`, `git diff --name-only {{PR_BASE}}...HEAD`, `git log origin/{{PR_BASE}}..HEAD`.
2. Do not push unasked `.md`, kit, reports, coverage, secrets, or mixed kit+ticket.
3. Branch is not `{{PR_BASE}}`. Preview Will push / Will ignore → stop until yes.
4. `git fetch origin` → `git pull --ff-only` if remote branch exists (stop on failure) → `git push -u origin HEAD` (no `--force`). Never `git merge origin/{{PR_BASE}}`.
5. `/create-pr` is separate.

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
