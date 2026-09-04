---
body_class: doc
pdf_options:
  format: A4
  printBackground: true
  displayHeaderFooter: true
  headerTemplate: '<div></div>'
  footerTemplate: '<div style="font-size:8pt;color:#5b6b7a;width:100%;padding:0 14mm;font-family:Segoe UI,Calibri,sans-serif;"><span>AI Context Kit · process guidance</span><span style="float:right;">Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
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
</style>

<div class="cover">
<h1>Process guidance — setup to first PR</h1>
<p>Steps 0–6 in order · what to install, what to connect, what to type · every step ends with a check</p>
</div>

One page per step. Do a step only after the **Check** in the previous step passes. Steps 0–3 are **once per machine / per repo**. Steps 4–6 repeat **every ticket**.

| Step | What | How often |
|------|------|-----------|
| **0** | Machine ready: Cursor, VPN, Node, git, **model**, **plugins** | Once |
| **1** | Connect Jira + Confluence (MCP with PAT) | Once |
| **2** | Connect Bitbucket (HTTP token or GitLens) | Once |
| **3** | Run the AI Context Kit on the repo | Once per repo (refresh when the kit changes) |
| **4** | Fill `AGENTS.md` for your work type | Once per repo, then when conventions change |
| **5** | `/analyze-ticket` — stop, update, continue | Every ticket |
| **6** | The remaining slash commands to the PR | Every ticket |

---

## Step 0 — Machine and Cursor setup

Do this before any connection step. Missing items here look like "MCP not working" later.

| Item | What you need | Check |
|------|---------------|-------|
| **Cursor** | Installed and signed in with your **work** account | Settings opens; account shows your iCIMS email |
| **VPN** | Connected — Jira, Confluence, and Bitbucket are internal | `jira.icims.net` opens in a browser |
| **Node.js** | On PATH (the scaffold script is Node) | `node -v` prints a version |
| **Git + SSH** | SSH key added to Bitbucket (push uses SSH, not a token) | `git ls-remote` on your repo succeeds |
| **Workspace** | Repos cloned under one parent, e.g. `C:\ICIMS\` | `C:\ICIMS\<repo>` exists |

### 0.1 Choose the model (LLM)

The model is per-chat in Cursor — bottom of the chat box.

| Work | Pick |
|------|------|
| `/analyze-ticket`, `/cross-repo-ticket`, `/code-review` | A **reasoning / thinking** model — these turns are judgement, not typing |
| `/generate-code`, test generation | A strong coding model — same family is fine |
| Quick questions | Any fast model |

<div class="callout warn">
<strong>[CONFIRM with your lead]</strong> which models are approved for iCIMS code, and confirm <strong>Privacy Mode</strong> is on (Cursor Settings → Privacy) so repo content is not retained for training. Do not paste customer data, PII, or credentials into chat regardless of model.
</div>

Switching model mid-ticket is fine. The commands behave the same — a weaker model just needs more corrections.

### 0.2 Plugins, extensions, and MCP servers

Install only what the process needs. More is not better.

| Type | Name | Why | Needed |
|------|------|-----|--------|
| MCP | **mcp-atlassian** (`confluence-icims`) | Jira + Confluence reading for `/analyze-ticket` | **Yes** |
| MCP / extension | **GitLens (GitKraken)** | Bitbucket sign-in for `/create-pr`; PR and blame views | Yes (or use a Bitbucket HTTP token) |
| Tool | **uv / uvx** | Runs the Atlassian MCP server | Yes (for step 1) |
| Extension | Language / lint extensions your repo already uses (ESLint, Prettier if in `package.json`) | Match the repo, not personal taste | Optional |
| Skills | `C:\ICIMS\icims-agent-skills` — e.g. `verify-ui`, `tanstack-query-best-practices`, `icims-i18n-translations`, `bitbucket-pr-review` | On-demand extras. **0–3 per repo** | Optional |

<div class="callout warn">
<strong>[CONFIRM with your lead]</strong> the approved plugin / extension / MCP list for your team before installing anything that talks to an external service. Do not install a bulk skills sync into a product repo — pick 0–3.
</div>

**Check:** `node -v` works, VPN is on, model picked, no unapproved MCP server in Settings → MCP.

---

## Step 1 — Connect Jira and Confluence (PAT via MCP)

Full instructions with JSON: **`Cursor_MCP_Jira_Confluence_Setup.md`** (steps 1–5).

Short version:

1. Create a **Jira** PAT at `jira.icims.net` (Profile → Personal Access Tokens). Copy it — shown once.
2. Create a **Confluence** PAT at `confluence.icimslabs.net`. Separate token.
3. Install the runner once: `winget install --id astral-sh.uv -e`, then confirm `uvx mcp-atlassian --help`.
4. Add both tokens to `%USERPROFILE%\.cursor\mcp.json` under one `confluence-icims` server.
5. Reload Cursor.

<div class="callout warn">
Tokens are passwords. Keep <code>mcp.json</code> out of Git. Never paste a token into a ticket, Slack, or a screenshot.
</div>

**Check:** Settings → MCP shows `confluence-icims` **green**, and the `curl` verify in the setup doc returns your account JSON.

---

## Step 2 — Connect Bitbucket (for opening PRs)

iCIMS uses **Bitbucket Server** (`bb.icimslabs.net`) — **not** GitHub. `gh` commands do not apply.

| Goal | What it uses |
|------|--------------|
| `git push` | **SSH key** — no token needed |
| `/create-pr` (open the PR from Cursor) | Bitbucket **HTTP access token**, or **GitLens** signed in to Bitbucket |
| Reading the ticket | Jira/Confluence MCP from step 1 — not Bitbucket |

Create the HTTP token at `bb.icimslabs.net` → Manage account → HTTP access tokens (repo write). Put it in `terminal.integrated.env.windows` as `BITBUCKET_TOKEN`, **not** in `mcp.json`.

**Check:** `[bool]$env:BITBUCKET_TOKEN` is `True` in a **new** terminal, and the API check in the setup doc returns **200**.

---

## Step 3 — Run the AI Context Kit on the repo

This writes the slash commands and `AGENTS.md` into your repo. Kit lives at `C:\ICIMS\ai-context-kit`.

```powershell
cd C:\ICIMS\ai-context-kit\context-kit\scaffold

# 1. Dry run — shows the detected stack and the file list, writes nothing
node scaffold-ai-context.mjs --repo C:\ICIMS\<your-repo>

# 2. First time — writes only files that do not exist yet
node scaffold-ai-context.mjs --repo C:\ICIMS\<your-repo> --apply

# 3. Refresh later, when the kit has been updated (keeps your AGENTS.md)
node scaffold-ai-context.mjs --repo C:\ICIMS\<your-repo> --apply --force --confirm-overwrite
```

| Flag | Effect |
|------|--------|
| *(none)* | Dry run — profile + file plan only |
| `--apply` | Write missing files only |
| `--apply --force --confirm-overwrite` | Refresh commands and `docs/`; **keeps** `AGENTS.md`, `CLAUDE.md`, `copilot-instructions.md` |
| `--force` alone | Does nothing without `--confirm-overwrite` |
| `--overwrite-agents` | **Replaces `AGENTS.md`.** Only on an empty or throwaway repo |

<div class="callout warn">
<strong>Never <code>--overwrite-agents</code></strong> on a repo with a filled-in <code>AGENTS.md</code> (job-dc, application-spa, prime-activation-spa). You would lose the team's rules.
</div>

**Frontend only.** The script needs `package.json`. A Java/Maven service (e.g. `question-service`) is not supported — it will error, and the frontend templates would be wrong there.

**Check:** the repo now has `.cursor/commands/`, `.claude/commands/`, `.github/prompts/`, `AGENTS.md`, `docs/command-rules.md`, and `.scaffold-ai-context/report.md`.

---

## Step 4 — Fill `AGENTS.md` for your repo and work type

The script writes a template with `[CONFIRM]` markers. A human fills them. This is what stops the AI inventing tools.

| Fill in | Example |
|---------|---------|
| Stack and package manager | Yarn, React version, TypeScript |
| Commands | real `package.json` scripts for unit / e2e / lint / build |
| Code structure | what lives in `src/api`, `src/components`, `src/hooks` |
| Non-negotiables | test import path, i18n namespaces, router rules, commit style |
| PR base | `master` or `develop` |

Then add what your **work type** needs:

| Work type | Add to `AGENTS.md` |
|-----------|--------------------|
| **Support / production case** | Where logs and repro steps live; the "smallest safe fix" rule; what must never change in a hotfix |
| **New feature** | Where a new module goes; the spec source (Confluence pattern); design/UX sign-off expectation |
| **Enhancement** | Which existing module owns it; backward-compatibility rules for public exports |
| **Test strategy** | Which layers this repo really has (unit / integration / e2e); the evidence path; that failing tests stay failing |

Lasting rule discovered later → run **`/update-context`** (ask first). Never put a Jira id in `AGENTS.md`.

**Check:** no `[CONFIRM]` left; every command in the table exists in `package.json`.

---

## Step 5 — `/analyze-ticket` (stop → update → continue)

Open the repo as the Cursor workspace root — **not** all of `C:\ICIMS`. Then type `/analyze-ticket` and paste the Jira key.

**Turn 1 — reading only. It stops.**

It gives you: ticket **type**, the Jira headline and description as facts, matching paths **in this repo**, a **Repos** table (is this repo enough, or is another repo needed), sources, AC, and anything it assumed.

Confluence is read only when the Jira links a page, or when Jira alone is not enough. Not on every ticket.

**Your controls at the stop:**

| You type | What happens |
|----------|--------------|
| **yes** / looks good / go | Turn 2 — Scope contract, **Files to change**, plan |
| **corrections** ("the repo is X", "AC also says Y") | It updates the reading and **stops again** |
| **edit** a detail | Same as corrections — your version wins |
| **cancel** / stop | Nothing was changed; both turns are chat only |

**Turn 2 — the plan.** Scope (IN / OUT / LIMITED / IRRELEVANT), test scope, a **Files to change** table (which repo owns which file), a numbered plan, assumptions, and **Ready: Yes / No**.

<div class="callout">
<strong>Nothing is edited in either turn.</strong> If it assumed something, it says so in one line — correct it and that version is used. It asks a question only when a wrong guess would change behaviour, an API, data, permissions, or security.
</div>

**Another repo is involved?** It names that repo and its local status: already open (it offers `/cross-repo-ticket` — **you** run it), cloned but not in the workspace (add the folder), or not cloned (clone it first). It never starts cross-repo by itself, and never plans files in a repo it cannot read.

**Check:** the reading matches the ticket, the plan names real files, **Ready: Yes**.

---

## Step 6 — The remaining slash commands

Run them one at a time. Each finishes by suggesting the **one** next command. Each stops before changing anything.

| Order | Command | What it does | Gate |
|-------|---------|--------------|------|
| 1 | `/cross-repo-ticket` | Only if more than one repo changes: one plan per repo, N PRs, producers merge first | Every involved folder must be open |
| 2 | `/refine-analysis` | Fix a wrong **plan** after Turn 2 | Chat only |
| 3 | `/generate-code` | Implements the approved plan — smallest change | Preview → **yes** |
| 4 | `/generate-unit-tests` | Hooks and utils | Preview → yes |
| 5 | `/generate-integration-tests` | Component + provider + MSW | Preview → yes |
| 6 | `/generate-e2e-tests` | **Only** if this repo already has Playwright/Cypress | Skip with evidence |
| 7 | `/quality-gate` | Real `package.json` scripts: lint / test / build + dependency advisories | **Stops if anything fails** |
| 8 | `/code-review` | Findings `file:line` vs the base branch | After the gate passed or was waived |
| 9 | `/final-report` | Measured results + review findings | No invented numbers |
| 10 | `/push-code` | Lists every file first, then pushes **this feature branch** | Refuses unasked `.md`, kit files, reports, secrets |
| 11 | `/create-pr` | Opens the Bitbucket PR into the base branch | Does **not** merge |
| 12 | `/address-review` | Classifies reviewer comments, fixes only what you approve | Then `/push-code` again |

Lasting repo rule (leads): **`/update-context`** — not a re-scaffold.

**Check:** gate green (or explicitly waived), PR URL on the Jira ticket.

---

## Rules that apply to every step

| Rule | Meaning |
|------|---------|
| **Preview → stop → yes** | A slash command is not permission to change files. You see "will apply" vs "will ignore" first |
| **This repo only** | One PR per Git remote. Never mix a DC library and a host SPA in one PR |
| **No invented tools** | If Playwright is not in `package.json`, it will not be suggested |
| **Failing tests stay failing** | Product code is not patched to make a test green — that is the developer's call |
| **Ask simply** | One or two plain questions with a recommended answer, not a checklist |
| **Secrets** | Tokens live in `mcp.json` / terminal env — never in a repo, ticket, or chat |

---

## If something does not work

| Symptom | Look at |
|---------|---------|
| Slash command not listed | Step 3 was not run in **this** repo, or the repo is not the workspace root |
| "No package.json" error from the script | Not a frontend repo (e.g. Java service) — the kit does not apply |
| Jira key not found | Step 1 — MCP not green, VPN off, or PAT expired |
| `/create-pr` suggests `gh` | Wrong host. This org is Bitbucket — see step 2 |
| AI suggests files that do not exist | `AGENTS.md` still has `[CONFIRM]` — finish step 4 |
| Answers feel generic | Wrong workspace root, or a weak model for an analysis turn — see step 0.1 |

---

## Related documents

| Document | Use it for |
|----------|-----------|
| `Cursor_MCP_Jira_Confluence_Setup.md` | Full token and MCP detail (steps 1–2) |
| `ai-workflow-phases.md` | What the kit is, what the script detects, daily workflow |
| `slash-commands-playbook.md` | Each command: does / does not / hard gate |
| `classroom-training-plan.md` | Training session and worked example |
| `docs/command-rules.md` (in your repo) | The rules every command follows |
