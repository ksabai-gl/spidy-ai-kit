# Analyze ticket — {{REPO_NAME}}

Follow [`docs/command-rules.md`](../../docs/command-rules.md) → **Output style** and **Slash command discipline**.

**Two turns.** Turn 1 = reading only. Turn 2 = plan only. Never both in one turn. Never write code.

## Turn 1 — Reading (chat only, then stop)

Print **exactly these six sections**, tables/bullets only:

### 1. Ticket

| Field | Value |
|---|---|
| Key | e.g. `ATS-123` |
| Type | Bug / Support / Story |
| Headline | one line |
| Description says | 2–3 bullets, facts only |
| Feature flag / config | key + source, or `not stated` |

### 2. This repo — matching paths

| Concern | File | How it's done today |
|---|------|---------------------|
| ... | `src/...` | one line |

If nothing matches: `none found` — one line why.

### 3. Repos

**Verdict:** `this repo enough` / `needs named remotes` / `unsure`

| Repo | Role | Local status | This ticket |
|---|---|---|---|
| {{REPO_NAME}} | this checkout | open | in scope |
| *(named remote only)* | producer / consumer | open / on disk / not cloned | LIMITED |

Only name remotes cited in Jira / AGENTS / package.json. Never invent.

### 4. Sources

| Source | Used? |
|---|---|
| Jira description + AC | yes |
| Jira comments | yes / none |
| Confluence linked page | yes / skipped (Jira enough) |
| Confluence search | skipped / N pages |

### 5. Assumptions and open question

| # | Assumption | Evidence |
|---|-----------|----------|
| 1 | ... | `path/to/file` |

**Question (only if a wrong choice would hit behaviour / API / data / permissions / security):**

> One plain question. Format: `A / B / value / skip`.

If nothing to ask: `No blockers.`

### 6. Confirm

> Reply `yes` to proceed to Turn 2, or send corrections. If you don't correct the assumptions, I'll use them.

**Stop.** Do not write Turn 2 in the same reply.

## Turn 2 — Plan (after `yes`, chat only)

Print **exactly these five sections**:

### 1. Scope

| Bucket | Items |
|---|---|
| IN | ... |
| OUT | ... |
| LIMITED (other repos) | ... |
| IRRELEVANT | ... |

### 2. Files to change

| Repo | File | Change | Why (≤ 8 words) |
|---|------|--------|----------------|
| {{REPO_NAME}} | `src/...` | edit / new | ... |
| *(named remote)* | path or `folder not open — confirm` | suggested only | ... |

- Only cite paths that exist. New files must sit in an existing folder.
- Never plan writes in a repo that isn't open.
- **Do not include test files here** — tests are added later by `/generate-unit-tests`.

### 3. Plan (≤ 6 steps)

| # | Step | File |
|---|------|------|
| 1 | ... | ... |

### 4. Assumptions carried into code

| # | Assumption | Impact if wrong |
|---|-----------|-----------------|
| 1 | ... | one line |

### 5. Ready + next

| Field | Value |
|---|---|
| Ready | Yes / No + one-line reason |
| Next | `/generate-code` (after your `yes`) |

## Do not

- Print prose. Tables and bullets only.
- Combine Turn 1 and Turn 2.
- Ask multi-part questions.
- Invent files, repos, AC, or Confluence pages.
- Plan tests. Plan `AGENTS.md` edits. Plan work in unopened repos.
- Recommend more than one next command.
