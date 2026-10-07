---
mode: 'agent'
description: 'Repo reading only. No Jira. No code. Ask intent if path-only.'
---

# Analyze repo - {{REPO_NAME}}

Follow [`docs/command-rules.md`](../../docs/command-rules.md) -> **Output style** and **Slash command discipline**.

**No Jira. No code. Chat only.** Ticket work stays on `/analyze-ticket`.

## Hard rules (every turn)

1. **User input only.** Do exactly what they asked this message. Do not add extra searches, folders, commands, or a full-repo dump.
2. **Confirm before any action.** Path-only -> ask intent, **stop**. Found a remote repo -> show name, **stop**, wait for `yes` / correct name / `skip`. Never clone, never add a folder, never write files without that **yes**.
3. **No hallucination.** Every path and repo name needs evidence (`{{MANIFEST_FILE}}`, import, or `AGENTS.md`). Missing -> `none found`, then ask. Never invent Bitbucket projects or files.
4. **No redundant output.** Print only sections that match the intent. Skip Compare if they did not ask. Skip Other repos if they only asked stack. Do not suggest `/generate-code`, tests, or PRs.

## When to use

- Understand this repo (stack, folders)
- Find which component / tab renders, and which other repo owns it
- List dependencies from `{{MANIFEST_FILE}}`
- Compare to **another folder already open** in the workspace

## Do NOT use when

- They pasted a Jira key or Jira URL -> tell them to run `/analyze-ticket <KEY>`. Stop.
- They want an implementation plan for a ticket -> `/analyze-ticket`
- They want architecture / C4 / future design write-up -> `/create-sdr`
- The other Git repo is only on Bitbucket and not on disk -> **name it, stop, wait for yes**. Do not clone. Do not browse Bitbucket.

## Input

`/analyze-repo [<repo-path>] [question]`

- `<repo-path>` required if the workspace has 2+ folders. Never guess.
- One workspace folder and no path -> use that folder.

## Gate - intent (before any search)

If they pasted **only a path** (no question): **do not explore**. Ask **one** question, Benchmark, **stop**:

> What do you want? `A) stack/folders` / `B) find a tab or component (name it)` / `C) compare to another open repo (paste path)` / `D) I have a ticket` -> `/analyze-ticket` / `skip`

Resume reading only after they answer A/B/C (or they already asked a question in the first message). Their answer is the scope - do not widen it.

## Reading (chat only, then stop)

Stamp **Started** first (rule **0.H**). Read `AGENTS.md` + `{{MANIFEST_FILE}}`. Search **only** what this question needs.

Print tables/bullets. **Omit sections that do not apply**:

### 1. Intent

| Field | Value |
|---|---|
| Mode | stack / find-component / compare / deps |
| Repo | path used |
| Question | one line, or `none - asked first` |

### 2. This repo - stack

| Field | Value |
|---|---|
| Type | from `AGENTS.md` / `{{MANIFEST_FILE}}` |
| Package manager / build | evidence |
| Test runners | evidence or `none found` |

### 3. Matching paths

| Concern | File | How it's done today |
|---|------|---------------------|
| ... | `src/...` | one line |

If nothing matches: `none found` - one line why.

### 4. Other repos (dependencies)

**Verdict:** `this repo enough` / `named remotes` / `unsure`

| Package / import | Likely repo | Local status | Evidence |
|---|---|---|---|
| e.g. `@org/job-dc` | job-dc | open / on disk / not cloned | `{{MANIFEST_FILE}}` |

Only name remotes cited in `{{MANIFEST_FILE}}` / `AGENTS.md` / imports. Never invent.

**Not cloned -> show it, do not clone.** Print the package + likely repo name, **stop**, wait for the user to confirm (`yes` / correct name / `skip`). Clone or add a folder **only after they say yes**. Never `git clone` or add a workspace folder on your own. Do not fetch Bitbucket.

### 5. Compare (only if they asked **and** the other folder is open)

| Concern | This repo | Other repo | Evidence |
|---|---|---|---|
| ... | `path` | `path` | one line |

If the other path is not open: one line - add folder (clone first if needed). Skip this section otherwise.

### 6. Next

| Field | Value |
|---|---|
| Answered | one line |
| Next | Only if they asked: `/create-sdr` or `/analyze-ticket <KEY>`. Else `(none)` |

**Stop.** Do not write code. Do not start `/generate-code`.

## Burn less

- Cap at 5-8 matching paths. Prefer search over opening large files.
- Do not dump file contents into chat.
- Do not call Jira or Confluence.
- Do not list every dependency if they asked about one tab - only imports on that path.

## Do not

- Print prose. Tables and bullets only.
- Invent files or repos.
- Plan edits, tests, or PRs.
- Clone or add workspace folders yourself (even if you found the package name).
- Recommend more than one next command.
- Extra "helpful" sections they did not ask for.

## End every turn (required)

```
## Benchmark - /analyze-repo [Turn N]
| Metric | Value |
|--------|-------|
| Files read | |
| Files changed | 0 |
| Searches run | |
| Jira fetched | no |
| Started | yyyy-MM-dd HH:mm:ss |
| Ended | yyyy-MM-dd HH:mm:ss |
| Duration | Xm Ys |
| Model / mode | |
| Tokens (this command) | <n from log - omit if no row yet> |
| Tokens (chat total) | <sum of measured turns> |
```
