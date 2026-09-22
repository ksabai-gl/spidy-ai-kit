---
mode: 'agent'
description: 'Two-turn SDR; always save docs/architecture/<TICKET>-sdr.md and .pdf.'
---

# Create SDR - {{REPO_NAME}}

Produce a **Solution Design Record (SDR)**. **No production code.** Architecture + design doc only.

Follow [`docs/command-rules.md`](../../docs/command-rules.md) -> **Output style** and **Slash command discipline**.

**Template:** [docs/architecture/sdr.template.md](../../docs/architecture/sdr.template.md) - same section order as the iCIMS Confluence SDR pattern ([example](https://confluence.icimslabs.net/pages/viewpage.action?pageId=391101008)): TOC, Agenda, Goal, Overview, Open Questions, NFRs, C4 diagrams, Dependencies, Database, Interaction Patterns (journeys, sequences, APIs, privacy, analytics, data mgmt, test strategy, cloud).

**Two turns.** Turn 1 = codebase + ticket reading only. Turn 2 = full SDR after **yes**. Never both in one turn. Never write product code.

## When to use

- New capability / PRD / epic needs an architecture write-up before `/generate-code`
- Multi-service change where Ingredients, C4, DB, and APIs must be agreed
- After `/analyze-ticket` or `/cross-repo-ticket` when design sign-off is required

**Do not use** for a tiny bugfix with no architecture change - use `/analyze-ticket` only.

## Analyze first (mandatory)

Before Turn 1 output, inspect **real codebases** in this workspace:

1. Read root `AGENTS.md`, `{{MANIFEST_FILE}}`, folder layout for **this** repo.
2. Search routes, components, BFF/API clients, hooks, services, migrations, tests related to the ticket/PRD.
3. If other folders are **open** (SPA / BFF / monolith / libs), analyze those too - cite which root each finding came from.
4. Use **{{REFERENCE_REPO}}** only as a *pattern* reference - never copy its feature facts as if they exist here.
5. Every concrete name (service, table, path, endpoint) needs evidence: cite `path` / symbol, or mark `[INFERRED - CONFIRM]`.

**Do not invent** services, tables, columns, or APIs. Proposed-new items go under Ingredients / Open Questions as *proposed*, not as existing.

## Turn 1 - Reading (chat only, then stop)

Print **exactly these sections**, tables/bullets only:

### 1. Ticket / PRD

| Field | Value |
|---|---|
| Key | e.g. `ATS-123` |
| Headline | one line |
| Description says | 2-3 bullets |
| PRD / Confluence | link or `not linked` |

### 2. Repos analyzed

| Repo | Role | Local status | Evidence paths (examples) |
|---|---|---|---|
| {{REPO_NAME}} | this checkout | open | `src/...` |
| *(named remote)* | producer / consumer | open / on disk / not cloned | path or `folder not open` |

Only name remotes cited in Jira / AGENTS / {{MANIFEST_FILE}}. Never invent.

### 3. What exists today

| Concern | Repo | File / symbol | How it works today |
|---|---|---|---|
| … | … | `path` | one line |

If nothing matches: `none found` - one line why.

### 4. Gaps for SDR

| Gap | Blocker? | Need from you |
|---|---|---|
| … | yes / no | … |

### 5. Confirm

> Reply `yes` to produce the full SDR (Turn 2), or send corrections.

Print **Benchmark** (footer) → **Stop.** Do not write the SDR body in the same reply.

## Turn 2 - Full SDR (after `yes`)

1. Emit the **full SDR markdown** in chat following [docs/architecture/sdr.template.md](../../docs/architecture/sdr.template.md) section order.
2. Mermaid for C4/overview + sequence diagrams grounded in evidence from Turn 1.
3. Fill governance checklists from evidence, or Unknown + question.
4. End with:

| Field | Value |
|---|---|
| Codebase evidence | repos + key paths searched |
| Ready for architecture review | Yes / No + one-line reason |
| Next | `/analyze-ticket` or `/cross-repo-ticket` or `/generate-code` (one only) |

5. **Always save both files** under `docs/architecture/` (create the folder if missing):

| File | Path |
|------|------|
| Markdown | `docs/architecture/<TICKET>-sdr.md` |
| PDF | `docs/architecture/<TICKET>-sdr.pdf` |

Steps:
1. Write the **same** SDR body to `docs/architecture/<TICKET>-sdr.md` (no chat-only copy left unsaved).
2. Generate PDF:
   ```powershell
   node .cursor/scripts/md-to-pdf.mjs docs/architecture/<TICKET>-sdr.md
   ```
   (uses `npx md-to-pdf` on demand). If PDF generation fails: keep the `.md`, report the error, and tell the user they can print the `.md` to PDF - do not invent a PDF.
3. Chat one-liner: `Saved docs/architecture/<TICKET>-sdr.md` (+ `.pdf` if written).

## Do not

- Combine Turn 1 and Turn 2.
- Invent files, repos, tables, or APIs.
- Write product code or plan tests here.
- Crawl Confluence spaces - use linked page or Jira text only (same as `/analyze-ticket`).
- Skip saving the `.md` after Turn 2.

## End every turn (required)

Print **Benchmark** last (rule **0.H**).

```
## Benchmark - /create-sdr [Turn N]
| Metric | Value |
|--------|-------|
| Files read | |
| Files changed | |
| Searches run | |
| Started | yyyy-MM-dd HH:mm:ss |
| Ended | yyyy-MM-dd HH:mm:ss |
| Duration | Xm Ys (e.g. 0m 12s — never <1m) |
| Model / mode | <from summarize / picker — never Agent> |
| Tokens (input) | <n from summarize --latest> |
| Tokens (output) | <n from summarize --latest> |
| Tokens (this command) | <n from summarize --latest> |
```

## Inputs

### Jira / PRD / notes

<!-- paste below -->

Before Tokens rows: run `node .cursor/hooks/token-usage-summarize.mjs --command /<this-command> --latest` in Shell. Paste Model (if printed) + Tokens (input/output/this command). Duration must be exact `Xm Ys` (never `<1m`). Model must be the real id/picker name (never `Agent`). No chat total in Benchmark. See [docs/command-rules.md](../../docs/command-rules.md) → Benchmark block.
