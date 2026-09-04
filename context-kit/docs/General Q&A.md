---
body_class: doc
pdf_options:
  format: A4
  printBackground: true
  displayHeaderFooter: true
  headerTemplate: '<div></div>'
  footerTemplate: '<div style="font-size:8pt;color:#5b6b7a;width:100%;padding:0 14mm;font-family:Segoe UI,Calibri,sans-serif;"><span>AI Context Kit · what it is, what changes, and every question answered</span><span style="float:right;">Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
  margin:
    top: 14mm
    bottom: 18mm
    left: 14mm
    right: 14mm
---

<style>
@page { size: A4; margin: 16mm 14mm 18mm 14mm; }
html { font-size: 11pt; }
body { font-family: "Segoe UI", Calibri, "Helvetica Neue", Arial, sans-serif; color: #1a2330; line-height: 1.5; }
h1 { font-size: 20pt; color: #0b3a5b; margin: 0 0 8pt; }
h2 { font-size: 13.5pt; color: #0b3a5b; border-bottom: 2.5px solid #1a7a8c; padding-bottom: 4pt; margin: 18pt 0 10pt; page-break-after: avoid; }
h3 { font-size: 11.5pt; color: #145a73; margin: 12pt 0 6pt; page-break-after: avoid; }
h4 { font-size: 10.5pt; color: #145a73; margin: 10pt 0 4pt; page-break-after: avoid; }
p, li { font-size: 10.5pt; }
table { width: 100%; border-collapse: collapse; margin: 8pt 0 12pt; font-size: 9.5pt; }
th { background: #0b3a5b; color: #fff; text-align: left; padding: 6pt 8pt; }
td { padding: 5pt 8pt; border-bottom: 1px solid #d5dee6; vertical-align: top; }
tr:nth-child(even) td { background: #f4f8fa; }
code, pre { font-family: Consolas, "Cascadia Mono", "Courier New", monospace; font-size: 8.5pt; }
code { background: #eef3f6; padding: 1pt 4pt; border-radius: 2pt; color: #0b3a5b; }
pre { background: #0b3a5b; color: #e8f4f7; padding: 10pt 12pt; border-radius: 4pt; white-space: pre-wrap; word-break: break-word; }
.callout { background: #e8f4f7; border-left: 4px solid #1a7a8c; padding: 8pt 12pt; margin: 8pt 0 12pt; }
.callout.warn { background: #fef3c7; border-left-color: #d97706; }
.cover { background: linear-gradient(135deg, #0b3a5b 0%, #1a7a8c 100%); color: #fff; padding: 18pt 20pt; border-radius: 6pt; margin-bottom: 14pt; }
.cover h1 { color: #fff; font-size: 18pt; }
.cover p { margin: 4pt 0 0; opacity: 0.95; }
.vs { display: table; width: 100%; margin: 8pt 0 12pt; }
.vs > div { display: table-cell; width: 50%; vertical-align: top; padding: 8pt 10pt; }
.vs .a { background: #fdf1f1; border-left: 4px solid #c0504d; }
.vs .b { background: #eef7f2; border-left: 4px solid #1a7a8c; }
.vs h4 { margin-top: 0; }
</style>

<div class="cover">
<h1>AI Context Kit — what it is, what changes, and every question answered</h1>
<p>One ticket walked through the normal way and the kit way · honest metrics · complete Q&amp;A</p>
</div>

This is a reference document, not a slide deck. Read it end to end once; keep section 9 open when people ask questions.

**Ground rule:** only measured numbers. Where we did not measure something, this document says so instead of estimating. Evidence file for everything claimed here: `job-dc/docs/reports/ATS-131433-final-report-2026-08-14.pdf`.

---

## 1. What this is

It is two things, and neither of them is a new AI model.

**First, repo rules.** A file called `AGENTS.md` in each repo describes how *that* repo actually works: the package manager, the real test commands, what lives in which folder, the conventions that are not negotiable (test import path, i18n namespaces, commit style), and the branch a PR targets. Every AI session in that repo reads it before answering.

**Second, a fixed set of slash commands** — the same ones in Cursor, Claude, and Copilot — that walk a ticket from reading to pull request in a defined order, stopping at the points where a human decision is required.

The daily path is:

`/analyze-ticket` (reading → **stop** → plan after yes) → `/cross-repo-ticket` if more than one repo → `/refine-analysis` if the plan is wrong → `/generate-code` → unit and integration tests → `/quality-gate` → `/code-review` → `/final-report` → `/push-code` → `/create-pr` → `/address-review` if reviewers comment.

**What it is not:** a magic code generator, a second Jira bot, a replacement for code review, or something that can see a repo you have not opened.

---

## 2. The problem it solves

Everyone on the team already uses AI in the IDE. The problem is not access to AI — it is that every session starts from nothing and the model fills the gaps with plausible guesses.

| Failure mode | What it looks like in practice |
|--------------|-------------------------------|
| **Invented tooling** | It writes Playwright specs for a component library that has no e2e runner at all, because "every app needs e2e" |
| **Invented files** | It references `src/services/api.ts` because most React projects have one — this repo does not |
| **Scope explosion** | You ask for a selection bug fix and get a refactor of the list, the preview, and the state layer |
| **Silent cross-repo guessing** | The fix really needs the host SPA, so it writes SPA code inside the library repo, into a PR that can never merge |
| **Green-at-any-cost tests** | A test fails, so it edits the product code until the test passes, hiding the actual defect |
| **Unrepeatable results** | Two developers, two prompt styles, two different answers to the same ticket — and no way to review the difference |
| **No handover** | The reasoning lives in a chat window nobody else will ever read |

None of these are model failures. They are context failures: the model was never told what this repo is, and was never made to stop before acting.

---

## 3. The same ticket, both ways

This is the comparison worth walking through slowly. Same Jira, same model, same IDE. Only the context and the stopping points differ.

**The ticket — ATS-131433:** bulk-select several candidates, open one profile in the carousel, action that one candidate, and the *other* selections must stay selected. Only the actioned id is dropped.

### 3.1 The normal way

<div class="vs">
<div class="a">
<h4>You type</h4>
<p><em>"Fix ATS-131433 — when I action a candidate in the carousel the bulk selection resets. Keep the other selected ones."</em></p>
</div>
<div class="b">
<h4>What comes back</h4>
<p>An implementation plan <strong>and</strong> code, in the first response, before anyone has agreed what the ticket touches.</p>
</div>
</div>

What happens next, step by step:

1. The model does not know `job-dc` is a **library** consumed by a host SPA, so it writes changes for both — in one repo, in one branch.
2. It names files that sound right. Some exist, some do not. You only find out by opening them.
3. It adds a Playwright spec, because the ticket sounds like a user flow. There is no Playwright in this repo.
4. You start correcting. Each correction is another prompt, and the model has already written code against the wrong assumption, so the correction is a rewrite rather than an edit.
5. Tests fail. The model offers to adjust the component until they pass.
6. You commit. The diff includes a stray `.md` file and a config change nobody asked for.
7. Review comes back with "why is the SPA in this PR?" — and the work is redone.

The cost is not in the first answer. It is in step 4 and step 7, where the wrong direction is discovered **after** the code exists.

### 3.2 With the kit

<div class="vs">
<div class="a">
<h4>You type</h4>
<p><code>/analyze-ticket</code> then paste <code>ATS-131433</code></p>
</div>
<div class="b">
<h4>What comes back</h4>
<p>A <strong>reading only</strong> — type, the Jira facts, real paths in this repo, which repos are involved — and then it <strong>stops</strong>. No plan, no code.</p>
</div>
</div>

What happens next, step by step:

1. Before answering, it reads `AGENTS.md` and `package.json`. It now knows this is a Vitest library with no e2e runner, and that the PR base is `master`.
2. Turn 1 gives the ticket type, the headline and description as facts, the files in **this** repo that match, and a repos table stating that the host SPA is also involved — named, with the evidence, and marked as something this repo cannot change.
3. **It stops and asks you to accept the reading.** In the real run, v1 was too wide: it included the list and the preview. That was corrected in one sentence — before a single line of code existed.
4. After your yes, Turn 2 gives the scope contract (in scope, out of scope, limited, irrelevant), the files to change with the repo that owns each one, a test scope, and a numbered plan.
5. `/generate-code` shows the file list first and waits. Then it makes the smallest change: `deselectByIds` on the carousel and list refs, wired to `useSelections`.
6. Tests are generated for the layers that actually changed. No Playwright, because `package.json` has none — and it says so rather than silently skipping.
7. `/quality-gate` runs the repo's real scripts. `/code-review` reports findings against the base branch. `/final-report` records what was measured.
8. `/push-code` lists every file before pushing and refuses the stray `.md`. `/create-pr` opens the Bitbucket PR and does not merge it.
9. The host SPA work is still needed — and it is written down as a named leftover, not faked.

### 3.3 Where the two paths actually diverge

| Moment | Normal prompting | With the kit |
|--------|------------------|--------------|
| Before the first answer | Model knows only your prompt | Model has read `AGENTS.md`, `package.json`, and the real folder list |
| First response | Plan **and** code together | Reading only, then a hard stop |
| Cost of a wrong reading | Rewrite after code exists | One sentence, before code exists |
| Files it names | Plausible; some do not exist | Cited real paths, or an explicit `none found` |
| Tools it assumes | Playwright, Prettier, routers the repo never had | Only what `package.json` contains; skipping needs evidence |
| Second repo | Code written blind into the wrong repo | Named, marked limited, and you are told to open or clone it |
| Unknowns | Filled in confidently | Stated as an assumption with the pattern it follows, or one plain question |
| Failing test | Product code edited until green | Failure kept and reported; the fix is your call |
| What gets committed | Whatever is staged | File list shown first; kit files, reports, and secrets refused |
| Handover | A chat window | A report: files, tests, review findings, named leftovers |
| Two developers, same ticket | Two different answers | The same sequence and the same output shape |

<div class="callout">
<strong>The one-sentence version:</strong> the kit does not make the model smarter. It makes the model accountable to this repo, and it makes it stop at the two moments where wrong work is cheapest to catch — before the plan, and before the code.
</div>

---

## 4. What the evidence actually shows

From the ATS-131433 run, all measured:

| What | Result |
|------|--------|
| `/analyze-ticket` v1 | Scope too wide — included list and preview. Marked as inferred, corrected by a human. |
| `/refine-analysis` v2 | Narrowed to carousel + `useSelections`, plus a host SPA dependency named explicitly |
| `/generate-code` | `deselectByIds` → `deselectSelections` / `deselectSelectedApplications` |
| Tests | **83 passed, 0 failed** (10 unit + 73 integration) |
| Coverage | `useSelections.ts` **100%** statements; carousel and list context above the 85% gate |
| `/code-review` | Approved the `job-dc` API; flagged that the mixed `ai-adoption` branch must not be the PR |
| Honest leftover | The host SPA still has to call the new ref, on success only |

The interesting number is not 83/83. It is **v1 being wrong and costing one sentence to fix**. That is the mechanism this whole process exists for.

---

## 5. What you get instead of the normal way

Each benefit below has a mechanism behind it — not a hope.

| You get | Because |
|---------|---------|
| Fewer invented tools and files | The command must read `package.json` and `AGENTS.md` first, and cite a real path or say `none found` |
| Wrong scope caught early | The reading turn stops before any plan, so a misunderstanding costs a sentence |
| A plan a reviewer can check | Scope contract with an explicit **out of scope** list, plus a files-to-change table naming the owning repo |
| Honest cross-repo handling | Another repo is named and marked limited; nothing is written into a repo the AI cannot read |
| Tests that mean something | A failing test stays failing and lands in the report; product code is never edited to force green |
| Clean pull requests | The push command lists every file first and refuses kit files, reports, coverage, and secrets |
| A repeatable team process | The same commands and the same output shape for every developer, in Cursor, Claude, and Copilot |
| Written handover | The final report has files, measured tests, review findings, and named leftovers |
| Fast onboarding for a new repo | One command writes the whole context pack; a person fills the `[CONFIRM]` lines |

---

## 6. Limits — say these before someone finds them

Being straight about the edges is what makes the rest credible.

- **One repo at a time.** Cross-repo work needs every involved folder open, and produces one PR per repo — never one PR spanning two remotes.
- **Frontend only today.** The scaffold requires `package.json`. A Java/Maven service such as `question-service` is not supported; a backend pack would be new work.
- **It cannot see what is not open.** A repo that is not cloned or not in the workspace gets named, not planned.
- **It does not replace review.** It produces review input; a human still approves.
- **It does not fix production by itself.** Incidents still need a person deciding what is safe.
- **No ROI dashboard.** Token use and time saved were never instrumented, so there are no numbers for them.
- **It is only as good as `AGENTS.md`.** A template left full of `[CONFIRM]` gives generic answers.

---

## 7. Rolling it out

1. Clone `ai-context-kit` once, anywhere (we use `C:\ICIMS\ai-context-kit`).
2. For a new repo, dry-run first, then apply:

```powershell
node scaffold-ai-context.mjs --repo C:\ICIMS\<repo>
node scaffold-ai-context.mjs --repo C:\ICIMS\<repo> --apply
```

3. To pick up later kit changes, refresh — this keeps your `AGENTS.md`:

```powershell
node scaffold-ai-context.mjs --repo C:\ICIMS\<repo> --apply --force --confirm-overwrite
```

4. Fill every `[CONFIRM]` in `AGENTS.md`, then run `checklist-new-repo.md`.
5. Daily use: open **that repo** as the workspace root and start with `/analyze-ticket`.
6. Cross-repo ticket: add all involved folders first, then `/cross-repo-ticket`.

<div class="callout warn">
<strong>Never use <code>--overwrite-agents</code></strong> on a repo with a filled-in <code>AGENTS.md</code> (job-dc, application-spa, prime-activation-spa). <code>--force</code> alone does nothing; it needs <code>--confirm-overwrite</code>, and that combination protects <code>AGENTS.md</code>.
</div>

Setup for Jira, Confluence, and Bitbucket, plus model and plugin choices, is in `process-guidance.md`.

---

## 8. Metrics — what we can and cannot claim

| Can show (measured) | Cannot claim (never instrumented) |
|---------------------|-----------------------------------|
| 83 passed / 0 failed on ATS-131433 | Token consumption or percentage saved |
| `useSelections` 100% statements; context files above the 85% gate | "X% faster than a developer" |
| v1 scope wrong, corrected before any code | Company-wide accuracy percentage |
| Ticket-only branch instead of a mixed one | Defect-rate improvement |

If leadership wants the missing numbers, they are obtainable: screenshot the Cursor usage panel per command for tokens; timebox one comparable ticket with and without the kit, same person; and count wrong-file PRs and review comments before and after.

---

## 9. Full Q&A

Short, complete answers. Give the answer, then stop.

### 9.1 Value and differentiation

**How is this different from just prompting AI in the IDE?**
Plain prompting starts from zero every session and guesses your stack, so the quality depends on who typed the prompt. Here the repo's rules and the same commands are already loaded, and the process stops for approval at fixed points, so every developer gets the same steps and the same output shape.

**Why a script instead of copying files between repos?**
Hand-copying does not scale and drifts immediately. The script detects the stack from `package.json` and folder layout, then writes the Cursor, Claude, and Copilot sets plus the docs in a couple of seconds — and re-running it is how a repo picks up later improvements.

**What is the single biggest benefit?**
A wrong understanding of the ticket dies in the reading turn for the price of one sentence, instead of surviving until code review. That happened on the real ticket: v1 included the list and preview, and was corrected before any code existed.

**Is it really helpful, honestly?**
Yes for ticket work inside one frontend repo. ATS-131433 went analyze → correct the scope → code → 83/83 tests → review → PR, with the host SPA dependency named rather than faked. It is not helpful for backend repos today, and it does not remove the need for review.

**How much velocity will we gain?**
We never ran a with-and-without baseline, so there is no honest number to give. What is visible is reduced rework — a wrong plan corrected before coding, and PRs that do not come back for containing the wrong repo's files. We can time one comparable ticket both ways next sprint if you want a real figure.

**How many tokens does it save?**
The tool did not display a token count, so no percentage. The design reduces tokens by sending thin repo rules instead of pasting large parts of the repo into chat, and by stopping after the reading turn rather than generating a plan and code you would throw away.

**How are hallucinations controlled?**
Three mechanisms. It must read `package.json` and `AGENTS.md` before answering and cite real paths or say `none found`; it cannot skip a layer with "N/A" without evidence; and anything it could not verify must be labelled as an assumption with the pattern it follows, or raised as one plain question. That is why it will not add Playwright to a repo that has none.

**Will it cover everything?**
No, and that is deliberate. It works on one repo at a time, and work belonging to another repo is named and marked limited rather than invented.

### 9.2 Practical — will it work for me

**Does it work on my repo?**
Any frontend repo with a `package.json` — component libraries and SPAs both. A Java or Maven service such as `question-service` is not supported; the script stops rather than writing the wrong stack.

**Do I have to use Cursor?**
No. The same commands are written to `.cursor/commands/`, `.claude/commands/`, and `.github/prompts/`, so Cursor, Claude, and Copilot users follow the identical process.

**I already have an `AGENTS.md` — will it be overwritten?**
No. The refresh command explicitly protects `AGENTS.md`, `CLAUDE.md`, and `copilot-instructions.md`. Only `--overwrite-agents` replaces them, and we do not use that flag on real repos.

**How long does it take to onboard a repo?**
The command itself takes seconds. Filling the `[CONFIRM]` lines in `AGENTS.md` honestly takes a few minutes and is the part that determines quality.

**How do I get later improvements to the kit?**
Re-run with `--apply --force --confirm-overwrite`. It refreshes the commands and docs and keeps your `AGENTS.md` untouched.

**What if the ticket spans two repos?**
Open both folders in the workspace and run `/cross-repo-ticket`. You get one plan and one pull request per repo, with a merge order that puts the producer first and the consumer's PR referencing it.

**What if the other repo is not cloned?**
It tells you to clone it and add the folder, and it will not plan files inside a repo it cannot read. Guessed paths for an unread repo would be worse than no plan.

**The ticket has no acceptance criteria — will it just stop?**
No. It reports what it found in the repo and the ticket, decides anything that clearly matches an existing pattern and says so in one line, and asks only when a wrong guess would change user-visible behaviour, an API contract, data, permissions, or security.

**Do I need Confluence for every ticket?**
No. It reads a Confluence page when the Jira links one, or when Jira alone is genuinely not enough. A bug with a clear repro skips it entirely.

**Can I use it for a hotfix at 2am?**
Yes. The reading turn stays short for hotfixes, and the smallest-change rule keeps the fix narrow instead of turning an incident into a refactor.

**Does it help backend or QA-only work?**
Not today. The templates are frontend, and a backend pack would be new work rather than a flag on the current script.

**What if I do not have the Jira MCP connected?**
Paste the ticket text into the command instead. Everything else behaves the same; you only lose the automatic fetch.

### 9.3 Trust and quality

**Does it commit or push on its own?**
No. Every command that would change anything prints what it will do and what it will skip, then waits for your yes. You can remove items from that list before approving.

**What if I disagree with the plan?**
Say so in one line and your version wins — the reading is updated and it stops again. If a full plan already exists and is wrong, `/refine-analysis` revises it without touching `AGENTS.md`.

**Will it fake passing tests?**
No. If a new test fails against existing product code, the failure is kept and reported with the file and the assertion. Changing product code to go green is a developer decision, never the test command's.

**Does this replace code review?**
No. It produces review input — findings against the base branch — and a human still approves the pull request.

**Who is accountable if the AI writes a bug?**
The developer who opened the PR, exactly as today. The process makes the AI's assumptions visible so they can be challenged before merge.

**All these stops will slow me down.**
The stops are where wrong work is cheapest to kill. One sentence at the reading turn replaces a rewrite after code exists, which is the trade the whole process is built on.

**Will juniors stop learning?**
They now have to read a scope contract and a file list before any code is written, which is closer to how a senior approaches a ticket. The risk is approving without reading — that is a review habit, not a tool problem.

**What if it is confidently wrong?**
It has to cite the file or say `none found`, so a wrong answer is checkable rather than merely plausible. Anything unverified is labelled, which is what makes the rest trustworthy.

**Can it edit files I never asked about?**
No. Scope is in-scope-in-this-repo only, and the preview lists every file before anything is written. Drive-by refactors are explicitly disallowed.

**What stops a huge unreviewable PR?**
The smallest-change rule plus a mandatory out-of-scope list. A plan with nothing in "out of scope" should be sent back.

### 9.4 Risk, security, cost

**Does our code leave the company?**
Repo content goes to the model exactly as it does with any IDE AI. Privacy Mode is on, and the kit itself adds no new external service beyond Jira, Confluence, and Bitbucket, which we already use.

**Where do the tokens and credentials live?**
In your local `mcp.json` and terminal environment. They are never committed, and the push command refuses files that look like secrets.

**Is this security-approved?**
Confirm with your lead rather than answering from the room. The relevant fact is that the kit introduces no new destination for our code.

**What does it cost?**
Nothing beyond the Cursor seats already in place. The kit is repo files and a Node script.

**What if the script breaks my repo?**
It only adds context files, so `git status` shows exactly what changed and you can revert. It never touches `src/`.

**Which model should we use?**
A reasoning model for analysis and review, a strong coding model for generation. Confirm the approved list with your lead before standardising.

**Could one customer's data leak into another ticket?**
It reads the Jira you paste and the repo you have open. It does not fetch boards or crawl Confluence spaces, so there is no bulk pull of unrelated content.

### 9.5 Process and rollout

**Who maintains the kit?**
The kit repo is the source of truth. Improvements land there, and each repo picks them up by re-running the refresh command.

**How do we add a team rule?**
`/update-context`. It proposes the change, you approve, `AGENTS.md` is updated, and every later command follows the new version rather than the old chat.

**What if two developers edit `AGENTS.md`?**
It is a normal file in git — review it like code. Rules that affect everyone should go through the same review as source.

**Do we have to use every command?**
No. The chain is a default order. Skip a stage when the repo genuinely has nothing in that layer, and say why — the commands are built to skip with evidence rather than silently.

**What if someone ignores the process?**
Nothing breaks; they get generic AI output, which is exactly where we are today. Adoption is worth measuring by PR quality, not by policing.

**How do we roll this out?**
Scaffold the frontend repos, fill the `[CONFIRM]` lines, have each developer run one real ticket end to end, then review together what the AI got wrong. The corrections usually become `AGENTS.md` rules, which is the flywheel.

---

## 10. If you present this live

A ten-minute walkthrough that follows this document:

1. Open `job-dc` and show `AGENTS.md` — the repo's rules in one file.
2. Show the command list in `.cursor/commands/`.
3. Walk section 3 — the same ticket both ways. Spend most of the time here.
4. Open the ATS-131433 report PDF: coverage and review findings.
5. Jump to the actual code: `deselectByIds` and the carousel ref.
6. Show a scaffold dry-run against any repo.
7. Take questions with section 9 open.

**Closing line:** context files make AI local to the repo, tests prove the code, and leftovers stay visible. That is the accuracy story — not a fabricated 90%.
