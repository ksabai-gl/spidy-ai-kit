# AGENTS.md — {{REPO_NAME}}

**{{REPO_TYPE}}** — {{LANGUAGE_LABEL}}. Manifest: `{{MANIFEST_FILE}}`. Build: `{{BUILD_CMD}}`.

This is a **backend** repo. Do not apply React, Storybook, MSW, or `src/components` rules here.

## Where code lives

the server entry, routes, controllers, and services under `src/`. Do not plan `src/components` or Storybook.

| Path | Role |
|------|------|
{{STRUCTURE_TABLE_ROWS}}

## Commands

| Task | Command |
|------|---------|
| Unit tests | `{{UNIT_TEST_CMD}}` |
| Build | `{{BUILD_CMD}}` |

## Rules

- A pasted repo path is where to search. From the headline and description, open only the matching source lines. Do not open `docs/` or other `.md` files. Do not read a file end to end. Do not open a UI repo.
- A pasted headline and description is the ticket. Do not call Jira. If the file already does the work, say `already done` and do not plan a change.
- If a ticket paste describes UI work, ask once for the backend part only, or mark the UI out of scope.
- Read this file once per chat. Re-read only after `/update-context`.
- Do not edit code until `/generate-code` and the user says yes.
- Tests do not change production code to go green.
- Reference: **{{REFERENCE_REPO}}**.

## Commands to use

| Command | Purpose |
|---------|---------|
| `/analyze-ticket` | Plan this service only, from a pasted headline and description |
| `/generate-code` | Edit only files in the plan, after yes |
| `/generate-unit-tests` | Unit tests for the change |
| `/quality-gate` | Run `{{UNIT_TEST_CMD}}` and `{{BUILD_CMD}}` |
| `/generate-e2e-tests` | N/A — no UI. Say so and stop |
