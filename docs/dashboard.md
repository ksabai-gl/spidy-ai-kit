# Dashboard

A local web page for the kit. It shows what the kit already writes, and its buttons run the kit's own scripts and
commands. All the review and test logic stays in the kit.

## Start it

| From                           | Command                                      |
| ------------------------------ | -------------------------------------------- |
| Claude Code / Cursor           | `/dashboard`                                 |
| Terminal, in the ai-kit folder | `npm run dashboard`                          |
| Terminal, anywhere             | `node ~/.ai-kit/dashboard/server.mjs --open` |

It prints a link like `http://127.0.0.1:4477/?k=â€¦` and opens it. Keep the window open; Ctrl+C stops it.
Options: `--port <n>`, `--root <folder with your repos>`, `--reports <review-reports folder>`, `--open`.

## Restart after an update

The dashboard notices when its own files are newer than the running server and shows a red banner: close its window
(or Ctrl+C) and start it again. Until then some screens show the old behaviour.

The page also checks the server's API version on every load: the page files are read fresh, the server code only
at start, so after an update the page can be newer than the server (Browse, Pull requests and other buttons then
fail). The same red banner asks for a restart.

## Welcome and setup guide

When the dashboard opens (once per browser session) Spidy says hello; **Enter** goes to the project picker, and
**OK** to Home. Switch it off in Settings â†’ Safety. **Setup guide** (left menu) walks through install, start, folders,
GitHub, the first review, My kit and safety, with copyable commands; it can show the welcome again or start the tour.

## Round 15

- **Everything in Claude** (Agents & commands â†’ *Everything in Claude*): every slash command, agent and skill Claude
  Code can run, grouped by where it comes from: built into Claude Code, Spidy AI Kit, yours (`~/.claude`), in your
  repos (`<repo>/.claude`, marked *<repo> only*) and plugins. Each shows **who can change it** (read only, kit,
  editable, edit asks first) and **what it is allowed to do** (Read, Write, Shell, GitHub, Web, or all tools), plus
  checks with no AI: no description, too large, says read-only but can write, a name that replaces a Claude Code
  command. *Count use* adds how often each was used in the last 30 days (from Claude Code's local history).
  Your own files can be edited (with a line-by-line preview of the change and a backup in
  `~/.ai-kit/backups/claude`), switched off and on (renamed to `.disabled`), and **New** creates a command, agent or
  skill from a short read-only template. Repo files change only after a yes; nothing is committed. The same list in a
  terminal: `node scripts/claude-inventory.mjs [--repos <folder>] [--usage] [--json]`.
- **Files** everywhere in one table: name (with full location), type, size, modified (time ago and date), copy
  location, Open, Download, and a **Sort** choice (newest, oldest, name Aâ€“Z / Zâ€“A, largest, smallest, type).
- **Review result card** in the run panel (Result tab and the end of the conversation): score as a percentage against
  the 85% target, verdict, Critical / High / Medium / Low, the summary, the report folder and its files, and next
  steps (open the PDF, make or update the PDF, complete the report, open the review, feedback points, copy summary).
  It is read from the run's files by script, so it shows even when Claude's last message does not.
- Dashboard runs: sub-agents run in the foreground (a background agent was cut off when the run ended), files are
  found with Glob / Grep, and the pr-reviewer agent may save its findings with `cat > â€¦ <<EOF` when the guardrail hook
  is installed (it keeps that write inside the reports and temp folders). Blocked steps need no setting change.

## Round 14

- **A PR is reviewed in its own repo.** Picking another repo no longer matters: the dashboard reads the repo from the
  PR link (folder name, else the git remote) and runs there, with a note. Before, a kc-app-testing PR started in
  kc-api-testing searched the other folders (the blocked `git -C â€¦`, `dir C:\generic` steps) and wrote its report
  into `review-reports/kc-api-testing/`.
- **Reviews use the pr-reviewer agent, as in the terminal.** An earlier dashboard note told Claude to do the review
  itself; that run then wrote a findings file without title, PR link, summary, verdict or score, so the PDF had no
  summary and the list said _Scan only_. The note is gone. A findings file that still lacks them is reported at the
  end of the run (a script check), and the list works out the verdict and score from the findings with the kit rule.
- **Tokens saved**: the same PR on the same commit asks _review again?_ first; `/re-review` with no earlier review runs
  the full review; every run is told to stay in its repo and to ask one short question with options when something is
  unclear or costly (answer in the chat; the run continues).
- **Live**: Flow shows tokens as they are used; Pull requests rows show a run in progress (or waiting for your answer,
  or paused) and open it; Activity â†’ Running and recent lists Running / Waiting for you / Paused / Done / Failed,
  refreshed every 2 seconds, and a finished run can be taken off the list. **Activity** sits under My queue.
- **Files in this run** show the date, time, size and full location, with a copy button.

## Round 13

- **Feedback points**: Open / Merged / Closed / All before picking the pull request.
- **Look**: _Surprise me_ theme (a different theme each time the dashboard opens), a bigger Spidy logo, the PR
  **Actions** menu as a card with icons and short help (same options), and gentle motion on menus, picks and panels
  (off when the system asks for less motion).
- **Flow** view in every Claude run: start-up, Claude thinking and tool time, each step grouped by kind (scan, rules
  read, scripts, git / gh, writes), sub-agents as branches with their own steps, blocked steps marked, slowest steps.
- **Pause / Resume**: an AI run pauses (keeps its Claude session) and resumes where it stopped.
- **/re-review without an earlier review** of the PR runs the full `/pr-code-review` instead (dashboard and the
  command itself).
- **Why runs were slower than in the terminal**: a dashboard run cannot ask for approval, so plain read-only shell
  steps (`cd`, `ls`, `pwd`, `wc`, `head`, `tail`, `echo`) were refused and Claude tried again another way. They are
  allowed now; anything else blocked shows in the Flow view. Health â†’ **Commands in sync** compares the commands and
  agents Claude Code runs (`~/.claude`) with the kit and shows the update command when they differ.

## Round 12

- The dashboard is now called **Spidy AI Kit** (name, browser tab, Spidy as the logo). Commands, folders and
  settings keep their names (`/dashboard`, `npm run dashboard`, `~/.ai-kit`).

- **Feedback points**: pick a repo and then a **Pull request** to see only its points; a High / Medium / Low bar
  with counts switches the priority. _Is it valid?_ opens the run; **Save** in the run panel keeps the answer on its
  point (with the verdict) until you remove it.
- **Saved answers**: any run's answer can be saved (Activity â†’ Saved, kept in `~/.ai-kit/saved.json` across restarts).
  Remove one or **Clear all** (a backup is kept). Pages also remember their filters and picks; Settings â†’ General â†’
  _Reset filters and picks_ clears them.
- **Back** button on every page (previous dashboard page, or Home). **Projects** sits right under Home.
- **Home** starts on Settings â†’ _Default repo_ until you pick another repo; Who opens PRs follows the repo.
- **Docs & reports**: name, type, size, modified and Open / Download in fixed columns; every folder opens and
  closes under any filter; _Open all / Close all_ removed.
- **Tables** scroll sideways inside their card when they do not fit; Activity shows its tables one under another.
- **Faster**: Browse probes drive letters in parallel with a short timeout (an offline network drive used to stall
  it) and reads folders without blocking; repo facts and review runs are read again only when they change.

## Round 11

- **Module progress** lists modules by where they came from: one group per imported file, per repo's test folders,
  and _Added by hand_. Each group can be folded and removed. Removing an imported file removes the modules made from
  it; importing the same file again keeps them tied to it. **Start again** clears every module, sheet and the history
  for the project (the old file is kept as `~/.ai-kit/tracker/<project>.json.bak`). Every remove asks first.
- **Home** has a **Repo** dropdown next to the project: pick a repo and the numbers, reviews, PRs and people on Home
  show that repo only; it stays on Home. The number tiles have their box again.

## Round 10

- **Home**, top to bottom: the project dropdown (with its repos as links), six clickable numbers (open, merged,
  waiting, reviewed, average score, Critical + High), Needs attention | Recently reviewed, Quick start, Pull requests by
  repo | Who opens PRs, Module progress | My queue. The last sync time is under the project name on the left.
- **Rules & ideas** is one page: My local rules, Rule ideas, Kit checklist, project rulebooks, overlays, review steps.
  Every rule opens on a click (check, when to flag, section, file); _View the whole file_ shows the rule file rendered.
- **Feedback points** are one line each; a click opens the comment, the code it is about and the replies. _Is it
  valid?_ is one short read-only Sonnet run on the comment and its diff lines; an outdated comment is answered without AI.
- **Docs & reports** shows the reports folder as folders, with the file count of each folder (sub-folders included).
- **Projects**: each project with its repos (score, open PRs) and its own checklist (also in My queue).
- **Module progress**: an imported sheet can be opened again (_Change the import_) or removed.
- **Health â†’ Guardrails**: _Your own guardrails_ (block or ask on a command or file pattern, kept in
  `~/.ai-kit/guardrails.json`), a box to test any command, and _Suggest with AI_. **Evals**: your own cases in
  `~/.ai-kit/evals`, _Score a run_ (script, no AI).
- **Activity â†’ Report**: runs per day (AI and script), time, tokens, new tokens and cost by task, model and repo,
  slowest runs, every run, and a CSV download.
- **Trends**: a score donut (on target / close / low) and the average score of each repo instead of the line chart.
- **Settings â†’ Appearance**: an accent colour (colour picker or presets) on top of any theme.
- **Token counting**: dashboard runs now count sub-agent tokens (`modelUsage` of Claude Code's result), and the token
  meter counts each reply once with its final output count (Claude Code writes several rows per reply; the first one
  was kept before, so output tokens were too low).

## Round 9: overview, tracking and your own rules

The left menu is grouped: **Home**, **My queue**, then **Review** (Pull requests, Feedback points, Reviews, Rules &
checklist, Rule ideas, Trends & people), **QA & testing** (Module progress, Tests, Agents & commands) and **Kit** (Docs &
reports, Health, Tokens, Connections, Activity, Setup guide). Click a group to open or close it.

| Screen            | What it does (all script-only: no AI, no tokens)                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home              | Project dropdown (switches the project), open / merged / waiting PRs from GitHub, kit reviews and score, PRs by repo, module progress, needs attention, recent reviews, My queue                                                                                                                                                                                                                                                                                                                     |
| My queue          | Tasks, checklists, reminders and **scheduled workflows** (kit scripts only: doctor, check, triage, history, locators, coverage, preflight, trends), once or daily / weekdays / weekly. Reminders pop up (and as desktop notifications if allowed) while the dashboard is open; workflows run at their time while it runs. Also lists PRs waiting for your review, your open PRs and reviews with Critical / High open                                                                                |
| Feedback points   | Every review comment on the newest open PRs (people, CodeAnt, Copilot, CodeRabbit â€¦): inline threads, review bodies and conversation, with a priority read from the reviewer's words (High / Medium / Low). Filters, search, **Save as rule idea**, **Is it valid?** (asks Claude, read-only). Also in the PR **Actions** menu                                                                                                                                                                       |
| Rules & checklist | **My local rules** (add, edit, remove, _Export for a PR_), the kit lenses, the project rulebooks, overlays and the review steps, with search. The copy button on a kit rule makes a local rule that **replaces** it on this machine                                                                                                                                                                                                                                                                  |
| Module progress   | Modules with test cases, passed / failed / blocked, status, owner, dates, PRs, comments and attachments. Import an **Excel (.xlsx) or CSV** sheet (columns guessed from the header, change any; merge or replace), add by hand, or **From test folders** (each `tests/<module>` folder, totals from the specs, pass / fail from the last `/qa triage`). Status donut, pass / fail bars, history, imported sheets viewable, **PDF report** (or a printable web page when no browser for PDF is found) |
| Docs & reports    | Every report the kit wrote (review PDFs, summaries, web reports, findings, `docs/reports` of each repo, progress reports), filter by kind and repo, open or download                                                                                                                                                                                                                                                                                                                                 |

**Local rules.** Approved rules (Rule ideas â†’ _Approve_, or Rules â†’ _New rule_) go to `~/.ai-kit/local-rules/local-<lens>.md`.
The scan lists them like any overlay (`code-review/scripts/stack-detect.mjs`), so every review on this machine uses them at
once; a kit update keeps them and no repo is changed. _Export for a PR_ copies them with a `HOW-TO-ADD.md` to a folder you
pick; bring them into the ai-kit repo on a branch and raise a PR. After `install.mjs --update` the reviews pick them up from
the installed scan script.

**Review form.** _What is this PR?_, _Review depth_, _AI model_ and _Checklists for this review_: kit checklist (always),
my local rules, my kit rules, AI beyond the checklist (gap pass).

**Settings.** _General_: auto refresh and its interval (the top bar shows the last sync). _Appearance_: Light, Dark,
Spidyverse, Ocean, Forest, Sunset and High contrast. Browse opens the current Windows folder dialog (newest first in the
page browser).

## Safety: nothing is pushed, code is not changed

- Runs started here **never commit, push, merge, rebase, tag, open a PR or post to GitHub**. Claude Code gets those
  commands as disallowed tools, and the guardrail hook (rule **M8**, `AI_KIT_NO_PUSH`) blocks the rest
  (`gh api` writes, `post-review-comments.mjs` without `--dry-run`). `/ship` runs only in your own terminal.
- **File edits are off by default** (Settings â†’ Safety). Every AI run is then read-only: Claude reads, searches and runs
  the kit scripts, and only the reports folder is written (`AI_KIT_READ_ONLY`, `AI_KIT_WRITE_ROOTS`). Turn it on to get
  _Let Claude edit files_ per run (still off by default and confirmed each time).
- `/update-rules` may change the kit's own rule files, after your yes, and nothing else.

## Getting started

On the first open (after the folder setup) a six-tip tour points at Pull requests, New task, Reviews, Spidy,
Connections and the bell. Take it again from the bell â†’ _Take the tour_.

## Share a review

A review page has **Copy summary**: a short text with the result, the score, the counts, the must-fix findings
(Critical, High, mandatory) with their place, and the report name. Formats: Slack, Teams / GitHub (markdown), plain
text for an email.

## Notifications

Tips and warnings on the pages have an **X**; a closed tip stays closed (bell â†’ _Show closed tips_ brings them back).
The **bell** at the top right keeps every notice of the session: finished tasks, saved settings, new review results.

## First start

When no folders were confirmed yet, a short setup asks for the **repos folder** and the **review reports folder**
(with what it found, and a Browse button). Nothing is fixed to one machine: the reports folder is the dashboard
setting, else the kit's own setting (`~/.code-review-kit.json`), else a `review-reports` folder next to the kit or
inside the repos folder. Reviews started from the dashboard write to the folder it shows (`CODE_REVIEW_REPORTS_DIR`).

## Screens

| Screen            | What you see                                                                                                                                                                                                                                                                                                                                                                                    | Buttons                                                                                                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home              | PRs reviewed, reviews in 30 days, average score, open Critical + High, what needs attention, recent reviews                                                                                                                                                                                                                                                                                     | Quick start tasks                                                                                                                                               |
| Pull requests     | Open / closed / all PRs of every local repo on GitHub: author, state, reviewers, the kit's review score; open a row for commits, last committer, size, each reviewer's decision and who approved                                                                                                                                                                                                | Actions per PR: /pr-code-review, /re-review, /address-review, /verify-functional, /review-report, Explain (Ask Claude), open the kit review, GitHub, a terminal |
| Reviews           | Every reviewed PR: score, merge result, findings per severity, runs; search and filters                                                                                                                                                                                                                                                                                                         | Review a PR (AI)                                                                                                                                                |
| Review page       | One PR, run by run: score, merge result, summary, residual risk, findings (filter by severity, fix gate, text), dismissed scan hits, report files (PDF, HTML, summary)                                                                                                                                                                                                                          | Re-review with AI, copy a finding as a comment, mark a finding as a false positive                                                                              |
| Trends            | **Review scores**: score over time per repo, Critical / High per repo, most frequent rules. **People**: pick the project's repos or one repo; who opens PRs (open / merged / closed), who reviews (reviews, approvals, changes asked), with a _7 days_ column; bots left out                                                                                                                    | Trends report (text); last 7 / 30 / 90 / 180 days                                                                                                               |
| Rule ideas        | Lessons from review comments that no rule covers yet (waiting, added, rejected)                                                                                                                                                                                                                                                                                                                 | **Approve â†’ kit rule** (pick the checklist: general, UI, API, frontend, backend, project), Reject, Add your own, Turn waiting ideas into rules                  |
| Agents & commands | **My kit** tab: your own agents, slash commands and rules (see below). Other tabs: every kit agent (api-tester, qa-scope, regression-writer, test-fixer, ui-tester, pr-reviewer, plus your own in `~/.claude/agents`) and every kit command, marked _read-only_, _writes files_ or _changes things_                                                                                             | Run an agent with a task, run any command with its arguments, or Ask Claude anything in a repo; optional _let Claude edit files_                                |
| Tests             | Pick a repo                                                                                                                                                                                                                                                                                                                                                                                     | Triage last run, run history, fragile locators, coverage, pre-run check, quality check, AI triage, self-review before push                                      |
| Health            | **Doctor** (project, kit, Claude Code, the doctor per repo), **Guardrails** (every rule and its level, production hosts, protected branches, recent blocks and questions), **Evals** (golden cases)                                                                                                                                                                                             | Run the doctor; read-only otherwise                                                                                                                             |
| Token usage       | Tokens per command from the token meter (7 / 30 / 90 days)                                                                                                                                                                                                                                                                                                                                      | â€”                                                                                                                                                               |
| Connections       | GitHub, Jira and Confluence: connected or not, account, last 4 characters of the token, REST / MCP choice; GitHub CLI login; every MCP server in Claude Code and Cursor                                                                                                                                                                                                                         | Connect (test, then save), Test, Disconnect, REST only / REST then MCP / MCP only, log `gh` in, turn MCP servers on / off                                       |
| Activity          | Every task started from the page, with its output                                                                                                                                                                                                                                                                                                                                               | Open, stop                                                                                                                                                      |
| Settings          | Folders (Browse) and default repo; **projects** (add, edit, switch); **AI models** per kind of task (reviews, tests, agents, chat; _Use recommended_ = Opus for reviews, Sonnet for the rest); **token saver**; default gap pass; **your instructions** (all / reviews / testing); Claude Code path and allowed tools                                                                           | Save                                                                                                                                                            |
| Spidy             | A movable helper (drag it anywhere). **Home**: the spider at the top, _Hi, I am Spidy_, what it does, suggestions and recent tasks, and the chat box at the bottom; ask a question or type a `/command`, pick the repo and model, suggestions, recent tasks. **Chat**: the run's Conversation, Terminal and Result, replies, maximize. The **Terminal** menu item opens Spidy as a kit terminal | â€”                                                                                                                                                               |

Every task opens a side panel:

- **Conversation** (AI tasks): Claude's messages, its steps (show / hide), and your replies. **Terminal**: the raw
  output in a terminal view, with the exact command at the top. **Result**: the final answer, formatted.
- **Reply** while the task is open: type an answer, or click a quick reply read from Claude's question
  (`yes pdf`, `yes`, `no` â€¦). The reply continues the same Claude session (`claude -p --resume <session>`), so
  "Create a PDF? Reply `yes pdf`" works as in the terminal. Tick _Let Claude edit files_ for one reply when needed.
- **Files from this run**: PDFs, summaries and findings written under the reports folder, to open or download.
- **Download**: the result (`.md`) or the full output (`.txt`); copy the output or the command.
- **Terminal** button: opens a real terminal window in the repo (Windows Terminal or cmd, Terminal on macOS).
- **Minimize**: the task keeps running in a dock at the bottom right; a notice says when it ends or waits for a reply.

A review page has **Download** for the PDF, summary (`.md`), web report and findings (`.json`) of each run. Each finding
has **Explain** (Claude explains it in easy words with the fix), **Save as rule idea** and **Not a real problemâ€¦**.
The run panel and Spidy can be maximized; Claude's final answer is shown once (it repeats its last message).

## Every AI run: Options

Reviews also ask **What is this PR?** (detect it, UI / end-to-end tests, API tests, frontend, backend, frontend +
backend) and **Review depth** (Full, or Quick: scan + Critical / High only, no open-review research; the report is
still written). From the dashboard a review runs in the main session instead of the `pr-reviewer` subagent (the run is
read-only anyway), so every step shows and it is faster.

The run panel has **Stop**, **Resume** (continues a stopped run in the same Claude session), **Retry** (removes the
run and starts the same task again from the beginning) and **Files (n)** for the reports the run wrote. Quick replies
show only the answers Claude itself offered (`yes pdf`, `yes all`, `reject 2` â€¦).

- **Model**: the Settings choice for that kind of task, or another one for this run (replies can switch model too).
- **Your instructions**: added to the run on top of the kit rules and checklist (`--append-system-prompt`), plus the
  standing instructions from Settings.
- **Attachments**: upload files (test cases as CSV / Excel, a script, a spec, screenshots; up to 8 MB each) or pick a
  file on this computer. Claude gets read access to them for that run (`--add-dir`). Files with tokens or keys
  (`.env`, keys, `integrations.env`, `~/.claude.json`, anything in `~/.ai-kit`, `~/.ssh` â€¦) are refused.
- **Gap pass** (reviews): after the checklist and the mandatory open review, a second look for what the rules missed;
  new findings carry `source: open-review`. On by default if set in Settings.

## Token saver

On by default. Script-only commands (`/doctor`, `/check`, `/help`, `/qa triage | history | locators | coverage |
preflight | impact | defects | report | rerun`) run their script directly from the page and from Spidy: seconds, no
model, no tokens. Everything that needs judgement goes to Claude, which still uses the kit scripts for the
mechanical steps. Set GitHub to _REST only_ in Connections to keep MCP tool lists out of every chat.

## My kit: your own agents, commands and rules

_Agents & commands â†’ My kit_ adds your own files **next to** the kit's; nothing of the kit is changed or replaced.

- **My agents** (`~/.claude/agents`) and **My slash commands** (`~/.claude/commands`): Claude Code uses them in every
  project, and they show on the Agents and Commands tabs (_Your own_) and in Spidy (type `/name`).
- **My rules** (`~/.ai-kit/my-rules`): each rule has an on / off switch. Switched-on rules are added to every AI run
  from the dashboard, on top of the kit rules. _Use my rules in Claude Code too_ adds a marked import block to
  `~/.claude/CLAUDE.md` (a copy is kept first), so terminal and IDE sessions read them as well; untick to remove it.
- **Import a file** picks a `.md` file on this computer (Browse) and shows a preview first; **Write a new one** fills a
  template from a name, a description and the text. Files up to 64 KB; files with tokens or keys are refused.
- A file with the same name as a kit agent or command is refused, so it cannot hide the kit's. _Replace_ keeps the
  old file as a backup in `~/.ai-kit/custom-backup`; _Remove_ moves it there too.
- Rules can apply to **every run** or only to reviews, tests, UI, API, frontend or backend code (a marker in the rule
  file). _Save it as â†’ A kit rule for everyone_ turns an imported or written rule into a rule idea instead.
- Copies the kit installed in `~/.claude` (same names as kit agents and commands) are shown as the kit's, not yours.
- **Removed** lists what you removed; **Restore** puts it back.
- **Browse** opens the Windows (or macOS) file dialog; _Browse inside the page instead_ is the fallback.
- Your own instructions per run still work as before (Options â†’ Your instructions) and are added on top.
- A rule for **one repo** belongs in that repo's `AGENTS.md` (`/update-context`); a rule for **everyone** goes through
  Rule ideas and `/update-rules`.

## Rules from reviewers

A reviewer's own rule becomes a kit rule in two steps: **Save as rule idea** (on a finding, or _Add your own_ on Rule
ideas; `/address-review` also saves the valid comments a reviewer raised), then **Turn waiting ideas into rules**,
which runs `/update-rules` with permission to edit the kit's rule files. Nothing is added without your yes; _Reject_
stops an idea from coming back.

## Where the data comes from

| Data                    | File                                                                           |
| ----------------------- | ------------------------------------------------------------------------------ |
| Reviews and findings    | `<reports>/<repo>/<pr-n>/run-<n>/*-findings.json`, PDFs, HTML, summaries       |
| Trends                  | `<reports>/review-history.jsonl`                                               |
| Rule ideas              | `<reports>/rule-candidates.jsonl`                                              |
| Learned false positives | `<reports>/<repo>/learned-suppressions.yml` (written by `dismiss-finding.mjs`) |
| Health                  | `scripts/run-doctor.mjs --json`                                                |
| Token usage             | `hooks/token-meter.mjs --report --json`                                        |
| Project                 | `scripts/lib/project.mjs` (`~/.ai-kit/project.json`)                           |

The reports folder is the kit's own setting (`~/.code-review-kit.json`), else `review-reports` next to the kit.

## Connections

- **Tokens** go to `~/.ai-kit/integrations.env` (mode 600), the same file `/setup integrations` writes and the kit's
  REST scripts read. Only the keys of the tool you change are touched; every other line stays. A token is tested with
  one read-only call (`/user`, `/myself`) before it is saved, and the page only ever shows its last 4 characters.
  Addresses must be `https://`, and a redirect never carries the token to another host. A GitHub classic token with
  admin or delete scopes gets a warning: a fine-grained, read-only token is enough for reviews.
- **REST / MCP** per tool is saved in `integrations.config.json` and `integrations.env` (`GITHUB_TRANSPORT` â€¦), which
  the kit commands already read. _REST only_ is the cheapest: the scripts pass Claude a short summary instead of
  large MCP replies, and no MCP tool list is loaded.
- **Which GitHub token a run gets**: before every run and reply the dashboard tries, in order, the token saved here,
  `GH_TOKEN`, `GITHUB_TOKEN` and your `gh` login, and hands the run (as `GH_TOKEN` / `GITHUB_TOKEN`) the first one
  GitHub accepts. An expired one is skipped and named at the top of Connections and in the run's first lines, with
  how to remove it. (`gh` itself always prefers `GH_TOKEN` over its login, so an old `GH_TOKEN` in your environment
  variables breaks `gh` in a normal terminal until you remove it.)
- A review started from the **Pull requests** screen is told the PR's real head and base branch, so Claude reviews
  that branch even when another one is checked out.
- **GitHub access** (button on Pull requests, _Accounts & repos_ on Connections): which account kit commands use
  (_Automatic_, the saved token, or any `gh` account), _Make active in gh_ (`gh auth switch`), paste a token, **Check
  access** per repo with the reason a repo is refused (token cannot see it â€” Resource owner must be the
  organisation â€”, the organisation has not approved the token, SSO not authorized, missing permission), and which
  repos the Pull requests screen lists. Pull requests use the REST API with this access; no MCP server is needed.
- **GitHub CLI**: shows who `gh` is logged in as; _Log gh in with the saved token_ runs `gh auth login --with-token`
  with the token on stdin, never on the command line.
- **MCP servers**: Claude Code (user scope and each project's local scope, from `~/.claude.json`), Cursor
  (`~/.cursor/mcp.json`) and each repo's shared `.mcp.json` (shown, never changed). _Off_ saves the server's settings
  in `~/.ai-kit/mcp-parked.json` (mode 600) and removes it: Claude Code through `claude mcp remove`, Cursor by editing
  its file after a backup. _On_ puts the same settings back (`claude mcp add-json`). Start a new Claude Code session,
  or reload Cursor, afterwards. Connectors added on claude.ai are managed in claude.ai settings.
- Scripts started from the dashboard get the saved tokens in their environment, so REST works without loading
  `load-integrations.ps1` first.

## Safety

- Listens on `127.0.0.1` only. The printed link carries a one-time key, kept in a same-site cookie; without it the page
  and the API refuse to answer. Requests with another host or origin are refused, and every change needs a custom header.
- Buttons run only a fixed list of actions (`ACTIONS` in `dashboard/server.mjs`) with checked inputs and no shell.
  A PR link must be a GitHub pull request link; a repo must be one of the listed repos.
- Anything that writes a file (quality check scan, marking a false positive) asks first.
- AI tasks run `claude -p "/<command> â€¦"` inside the repo with the tools set in Settings. The default is read,
  search, the kit's `node` scripts and read-only `git` / `gh` commands (`git diff`, `git log`, `gh pr view` â€¦): no
  file edits, no commit, no push. _Let Claude edit files_ adds Edit / Write for that run or reply, after you confirm.
  `node` scripts can still do what the kit's scripts do, so the kit's guardrail hook (protected branches, secrets,
  production hosts) is the real limit and still applies. One AI task runs at a time.
- Commands that commit, push, post or change kit files (`/ship`, `/address-review`, `/update-rules`,
  `/update-context`, `/dismiss-finding`, `/setup`) ask for a tick before they run.
- Report files are served only from the reports folder; report HTML is shown with scripts off.
- Every line a run prints, every download and every shown command has the saved token values (and anything that
  looks like a GitHub / Atlassian token or an `Authorization:` header) replaced by `â€¢â€¢â€¢â€¢(hidden)`.
- Everything is per user and per machine: settings in `~/.ai-kit`, tokens in `~/.ai-kit/integrations.env` (mode 600),
  uploads in `~/.ai-kit/dashboard-uploads` (deleted after 7 days). Another person on another laptop has their own;
  never copy `~/.ai-kit` to someone else. The folder browser hides key and settings folders and never reads file
  contents.
- GitHub data uses REST GET only, with your token; PR lists are cached for 3 minutes, people stats for 10. When
  Node gets no answer (Node ignores the system proxy on office networks and VPNs), the same request goes through
  `gh api`, which follows the proxy settings. The Pull requests screen shows the active project's repos by default
  (_all repos_ shows the rest), grouped by repo.
- Runs never overlap: the same task on the same repo / PR cannot start twice, and only one AI task runs at a time.
  Every AI run is told to work only from what it can check (files, kit scripts, git, gh) and never to invent paths,
  lines, PR details or results. Settings â†’ Token saver can stop a run after N turns.
- A run that has only the mechanical scan shows the scan hits, the diff size, why the AI step did not finish, and,
  when it ran from the dashboard, its output and **Continue in chat**.
- **Tokens & saver** shows what every AI run from the dashboard used (tokens and cost, from Claude's own report), a
  token saver checklist with a _Fix_ link per item, and the Claude Code token meter (with setup steps when empty).
- Not built on purpose: a free shell in the browser (Spidy's terminal runs kit commands; the Terminal button opens
  your real terminal), changing guardrail levels from the page, and Cursor / Copilot as engines (no headless mode
  with the session control replies need; they keep using the kit inside their editors).

