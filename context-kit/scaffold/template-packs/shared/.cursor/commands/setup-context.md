# Setup context — {{REPO_NAME}}

Bare `/setup-context` does not call the model. Copy `node .cursor/scripts/run-setup-context.mjs`, or reply `/setup-context yes` and the hook runs it with `--apply`. Pass a repo path as `/setup-context <path>`. `/setup-context address` starts the agent only after that script fails. The script does not overwrite `AGENTS.md`. A repo with no kit files yet has no slash command — run `node <kit>/context-kit/scaffold/scaffold-ai-context.mjs --repo <target> --apply` from the kit folder once.

Install or update the AI context kit (`AGENTS.md`, `.github/prompts/`, `.cursor/commands/`, `.claude/commands/`, `docs/command-rules.md`, `skills-lock.json`) in a repo so slash commands work.

Follow [docs/command-rules.md](../../docs/command-rules.md) → **Slash command discipline**. Same command in Claude and Copilot. Copilot: [`.github/prompts/setup-context.prompt.md`](../../.github/prompts/setup-context.prompt.md).

## When it runs

- User types `/setup-context [<repo-path>]` directly.
- Any other `/command` finds its prompt file missing → tell the user to run this first; do **not** freehand.

## Input

- `<repo-path>` **required** in multi-root workspaces (2+ folders). Full path, e.g. `C:\ICIMS\person-spa` or `D:\work\my-repo`. If workspace has exactly one folder, that folder is used. Never guess.

## Step 1 — Resolve the kit location (never hardcode)

Try in order, stop at first hit:

1. `$env:AI_KIT_PATH` (or `$AI_KIT_PATH`).
2. `.ai-kit.json` in the target repo, walking up parents, key `kitPath`.
3. Sibling scan: parent of the target repo → any folder containing `context-kit/scaffold/scaffold-ai-context.mjs`.
4. **Ask** the user (plain English):

   ```
   Cannot find ai-kit. Where is it?
     A) paste a local path
     B) clone it (I'll run: git clone <url> <path>)
     C) set env var AI_KIT_PATH
   ```

   Then stop. Do **not** assume `C:\ICIMS\ai-kit` or any other absolute path.

Once found, offer to persist it (`.ai-kit.json` in the repo, or `setx AI_KIT_PATH`). Ask before writing.

## Step 2 — Detect what the repo already has

Print a short status table:

| Item | State |
|------|-------|
| `AGENTS.md` | present / missing / customised |
| `.github/prompts/` | N files present, list missing standard commands; **flag stubs** that only say "Follow `.cursor/commands/`" without the full procedure |
| `.github/copilot-instructions.md` | present / missing / customised |
| `.github/instructions/` | present (path-scoped) / missing |
| `.cursor/commands/` | N files present, list missing |
| `.cursor/hooks.json` | present (token-usage hooks) / missing |
| `.claude/commands/` | N files present, list missing |
| `docs/command-rules.md` | present / missing |
| `skills-lock.json` | version X (kit is Y) |
| Detected stack | Node / Maven / Gradle, framework hints |

Standard commands to check for: `analyze-ticket`, `analyze-repo`, `create-sdr`, `generate-code`, `code-review`, `refine-analysis`, `cross-repo-ticket`, `update-context`, `setup-context`, `create-pr`, `push-code`, `quality-gate`.

**Copilot parity:** every `.cursor/commands/<name>.md` must have `.github/prompts/<name>.prompt.md` with the **same procedure body** (YAML frontmatter + full text). Reject `*-generator.prompt.md` leftovers (`e2e-test-generator`, `unit-test-generator`, `integration-test-generator`) — use Cursor-aligned names only.
## Step 3 — Plan (preview, do not apply yet)

Print a **Will apply** table + a **Will skip** table:

| Action | Path | Reason |
|--------|------|--------|
| new | `.github/prompts/analyze-ticket.prompt.md` | missing |
| update | `docs/command-rules.md` | kit v1.2 → v1.4 |
| skip | `AGENTS.md` | user-owned, customised (use `--overwrite-agents` to force) |

Then show the exact command that will run:

```
node <kit>/context-kit/scaffold/scaffold-ai-context.mjs --repo <target> --apply
```

`<kit>` is the resolved path, not a hardcoded one. **Stop and confirm** — yes / no / dry-run.

## Step 4 — Apply

Only after **yes**. Run the scaffold command exactly as previewed. Print the resulting file list from the scaffold's own output. No extra edits.

## Step 5 — Verify + re-run original command

- Re-check the standard command files exist.
- If `/setup-context` was invoked because another `/command` failed, print:

  ```
  Setup complete. Re-run: /<original-command> <original args>
  ```

  Ask if the user wants it re-run now. Do not auto-run.

## Do not

- Hardcode `C:\ICIMS\ai-kit` or any absolute path.
- Overwrite `AGENTS.md`, `CLAUDE.md`, or `copilot-instructions.md` without explicit `--overwrite-agents` flag from the user.
- Freehand-answer the original `/command` after setup — always ask before re-running it.
- Apply without the preview + yes.
