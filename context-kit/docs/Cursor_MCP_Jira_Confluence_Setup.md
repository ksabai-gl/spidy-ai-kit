---
body_class: doc
pdf_options:
  format: A4
  printBackground: true
  displayHeaderFooter: true
  headerTemplate: '<div></div>'
  footerTemplate: '<div style="font-size:8pt;color:#5b6b7a;width:100%;padding:0 14mm;font-family:Segoe UI,Calibri,sans-serif;"><span>AI Context Kit · Cursor MCP setup</span><span style="float:right;">Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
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
<h1>Connect Jira, Confluence, and Bitbucket to Cursor</h1>
<p>MCP for ticket reading · Bitbucket token or GitLens for <code>/create-pr</code> · placeholders only — never commit a token</p>
</div>

Five steps for Jira and Confluence, then Bitbucket for opening a PR. Jira, Confluence, and Bitbucket each have their **own** token. Each token is shown **once** — copy it when it appears.

<div class="callout warn">
<strong>Do not put the Bitbucket token in the Jira/Confluence MCP.</strong>
<code>confluence-icims</code> / <code>mcp-atlassian</code> only talks to Jira and Confluence. It cannot create a Bitbucket PR. SSH is enough to <code>git push</code>. A Bitbucket HTTP access token (or GitLens sign-in) is what <code>/create-pr</code> needs to <em>open</em> the PR from Cursor.
</div>

---

## 1. Create the PATs (Jira DC + Confluence DC)

**Jira** — https://jira.icims.net

1. Avatar → Profile → Personal Access Tokens
2. Create token → name it `cursor-mcp`
3. Copy it now — it is shown once

**Confluence** — https://confluence.icimslabs.net

1. Avatar → Settings / Personal Access Tokens
2. Create token
3. Copy it now — it is shown once

These two tokens are passwords. They end up in `mcp.json` as plain text. Keep that file **out of Git**. Do not paste a token into a Jira ticket, Slack, or screenshot. Revoke and recreate if it is ever exposed.

---

## 2. Prerequisite — the MCP command

Cursor does not ship the Atlassian server; it runs `uvx mcp-atlassian`. Install `uv` once, then confirm the command resolves:

```powershell
winget install --id astral-sh.uv -e
uvx mcp-atlassian --help
```

If `uvx` is not recognised, open a new terminal (and if needed a new Cursor window) so PATH updates. Cursor can only start the server if this command works in your own shell first.

---

## 3. `mcp.json` — Jira + Confluence only

Path: `%USERPROFILE%\.cursor\mcp.json`  
(example: `C:\Users\<you>\.cursor\mcp.json`)

```json
{
  "mcpServers": {
    "confluence-icims": {
      "command": "uvx",
      "args": ["mcp-atlassian"],
      "env": {
        "CONFLUENCE_URL": "https://confluence.icimslabs.net",
        "CONFLUENCE_PERSONAL_TOKEN": "YOUR_CONFLUENCE_PAT",
        "JIRA_URL": "https://jira.icims.net",
        "JIRA_PERSONAL_TOKEN": "YOUR_JIRA_PAT"
      }
    }
  }
}
```

One server entry (`confluence-icims`) serves both products. Each has its own URL and token in the same `env` block. **Do not add `BITBUCKET_TOKEN` here.**

---

## 4. Reload Cursor (Jira / Confluence)

Settings → MCP — `confluence-icims` should show green / ready.

Already running? Toggle the server off and back on so it re-reads the file.

Still not green? Re-check step 2 in a fresh terminal, then the JSON in step 3 (a trailing comma or missing quote stops it silently).

---

## 5. Verify Jira and Confluence PATs (any folder)

Run from **any** PowerShell path (including `C:\ICIMS`). This is not a git command.

```powershell
# Jira
curl.exe -s -H "Authorization: Bearer YOUR_JIRA_PAT" "https://jira.icims.net/rest/api/2/myself"

# Confluence
curl.exe -s -H "Authorization: Bearer YOUR_CONFLUENCE_PAT" "https://confluence.icimslabs.net/rest/api/user/current"
```

JSON for your account = token works. Empty or auth error = recreate the token and update `mcp.json`.

Once green: `/analyze-ticket` can read the Jira key and linked Confluence pages. It still reads only matching pages, never a whole space.

---

## 6. Bitbucket — needed for `/create-pr` (include this)

**Include this in the team setup.** Without it, `/analyze-ticket` can work while `/create-pr` still fails (branch not creatable from Cursor, or GitHub `gh` used by mistake). iCIMS uses **Bitbucket Server** (`bb.icimslabs.net`), not GitHub.

| Goal | What you need |
|------|----------------|
| `git push` | SSH key. No Bitbucket PAT. |
| Open a PR from Cursor (`/create-pr`) | Bitbucket **HTTP access token**, **or** GitLens signed in to Bitbucket |
| Ticket reading | Jira + Confluence MCP (steps 1–5). Not Bitbucket. |

### 6.1 Create the Bitbucket HTTP access token

1. Sign in: https://bb.icimslabs.net
2. Avatar → **Manage account** → **HTTP access tokens**
3. Create token. Grant **project / repo write** (enough to open a PR on `IGN/job-dc`)
4. Copy it now — it is shown once

Do not paste this token in chat, Slack, or a ticket. If it leaks, revoke it and create a new one.

### 6.2 Where to put it in Cursor (not MCP)

Cursor has **no** Bitbucket token field. Use **one** of:

**Option A — recommended for REST / `curl` from the agent**

Settings → search `env` → `terminal.integrated.env.windows`, or edit `%APPDATA%\Cursor\User\settings.json`:

```json
"terminal.integrated.env.windows": {
  "BITBUCKET_TOKEN": "YOUR_BITBUCKET_HTTP_TOKEN"
}
```

Restart Cursor so new terminals see the variable. Do **not** commit `settings.json` with a real token into a product repo.

**Option B — GitLens (no PAT in settings)**

Cursor Settings → MCP → GitKraken / GitLens → connect **Bitbucket**. Then `/create-pr` can use that integration. If it asks you to sign in, it is not connected yet.

### 6.3 Verify Bitbucket (any folder)

```powershell
# Token visible in this Cursor terminal?
[bool]$env:BITBUCKET_TOKEN

# Live API (does not print the token). 200 = connected.
curl.exe -s -o NUL -w "%{http_code}" -H "Authorization: Bearer $env:BITBUCKET_TOKEN" "https://bb.icimslabs.net/rest/api/1.0/projects/IGN/repos/job-dc"
```

| HTTP code | Meaning |
|-----------|---------|
| **200** | Connected and authorized for `job-dc` |
| **401** | Missing, revoked, or wrong token |
| **403** | Token valid, no access to that repo |
| timeout | VPN / network — same class of failure as SSH timeout on push |

`git push` still uses SSH. A green Jira MCP does **not** mean Bitbucket is connected.

---

## If it still will not connect

| Symptom | Where to look |
|---------|----------------|
| `uvx` not recognised | `uv` is not on PATH. Reopen the terminal after `winget install --id astral-sh.uv -e`, then `uvx mcp-atlassian --help`. |
| Jira/Confluence server never turns green | Step 2 in a fresh terminal, then JSON in step 3. Invalid JSON fails quietly. Save, then toggle the server off/on. |
| One of Jira / Confluence works | Separate PATs from separate sites. Verify each with its own `curl` in step 5. |
| `[bool]$env:BITBUCKET_TOKEN` is `False` | Token not in this shell. Add `terminal.integrated.env.windows`, restart Cursor, open a **new** terminal. |
| Bitbucket `curl` is 401 | Recreate the HTTP access token. Do not use the Jira or Confluence PAT. |
| `/create-pr` offers `gh pr create` | Wrong host. This org is Bitbucket. Push with SSH, then REST/GitLens or the Bitbucket create-PR URL. |

---

## Suggested ticket path (after setup)

1. `/analyze-ticket` — needs Jira + Confluence MCP  
2. Code, tests, `/quality-gate`, `/code-review`, `/final-report`  
3. `/push-code` — SSH; feature branch only; does **not** merge `master`  
4. `/create-pr` — Bitbucket token or GitLens, **after** the branch is on origin; **creates** the PR (does **not** merge it)
