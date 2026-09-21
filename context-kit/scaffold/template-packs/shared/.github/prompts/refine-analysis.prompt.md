---
mode: 'agent'
description: 'Revise analyze Turn 2 plan; overwrite plan file.'
---

# Refine analysis - {{REPO_NAME}}

Revise prior `/analyze-ticket` **Turn 2** (Scope + plan). No code. Chat only until the revised plan is accepted - then **overwrite** `docs/reports/<TICKET>-plan.md` ([docs/testing/ticket-plan.md](../../docs/testing/ticket-plan.md)).

**Plan source:** this chat's Turn 2, else `docs/reports/<TICKET>-plan.md`. If neither exists -> tell user to run `/analyze-ticket` first.

Corrections **before** a plan exists: stay on `/analyze-ticket` Turn 1 - do not start Turn 2 until the reading is accepted.

User corrections win. Do not add new files or scope the user did not ask for. If a correction needs more Confluence / another repo: **ask**, **stop**. Do not invent.

If the correction is a **lasting** repo rule: **ask** to run `/update-context` - do not put it in `AGENTS.md` from this command.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) - analyze this repo first; do not invent files; do not N/A without evidence; do not add extra commands unless they apply.

## v1

<!-- paste or load from docs/reports/<TICKET>-plan.md -->

## Corrections

<!-- paste -->

## After accept

Overwrite `docs/reports/<TICKET>-plan.md` with the revised Turn 2 tables. One line: `Updated docs/reports/<TICKET>-plan.md`.  
`Next: /generate-code`
