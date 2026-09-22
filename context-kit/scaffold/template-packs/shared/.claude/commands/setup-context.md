# Setup context — {{REPO_NAME}}

Bare `/setup-context` does not call the model. Copy `node .cursor/scripts/run-setup-context.mjs`, or reply `/setup-context yes`. The script does not overwrite `AGENTS.md`.

Install or update the AI context kit (`AGENTS.md`, `.github/prompts/`, `.cursor/commands/`, `.claude/commands/`, `docs/command-rules.md`, `skills-lock.json`) in a repo so slash commands work.

Follow [`.cursor/commands/setup-context.md`](../../.cursor/commands/setup-context.md) and [`docs/command-rules.md`](../../docs/command-rules.md) → **Slash command discipline**.

## When it runs

- User types `/setup-context [<repo-path>]` directly.
- Any other `/command` finds its prompt file missing → assistant must tell the user to run this first; do **not** freehand.

## Step 1 — Resolve the kit location (never hardcode)

1. `$env:AI_KIT_PATH`
2. `.ai-kit.json` in target repo (walk up parents), key `kitPath`
3. Sibling scan: parent of target repo → any folder containing `context-kit/scaffold/scaffold-ai-context.mjs`
4. **Ask** the user (paste path / clone / set env var). Stop. Never assume an absolute path.

Offer to persist the resolved path (`.ai-kit.json` or `setx AI_KIT_PATH`) — ask first.

## Step 2 — Detect state

Print a status table: `AGENTS.md`, `.github/prompts/`, `.cursor/commands/`, `.claude/commands/`, `docs/command-rules.md`, `skills-lock.json` (version), detected stack, list of missing standard commands.

Standard commands: `analyze-ticket`, `analyze-repo`, `create-sdr`, `generate-code`, `code-review`, `refine-analysis`, `cross-repo-ticket`, `update-context`, `setup-context`, `create-pr`, `push-code`, `quality-gate`.

**Copilot:** each Cursor command needs `.github/prompts/<name>.prompt.md` with the **full procedure** (not a "Follow `.cursor/commands`" stub). Also check `.github/copilot-instructions.md` + `.github/instructions/`.

## Step 3 — Preview (Will apply / Will skip)

Print two tables and the exact scaffold command:

```
node <resolved-kit>/context-kit/scaffold/scaffold-ai-context.mjs --repo <target> --apply
```

**Stop and confirm.** yes / no / dry-run.

## Step 4 — Apply

Only after **yes**. Run the exact command. Print scaffold output.

## Step 5 — Verify + re-run

- Confirm standard files now exist.
- If triggered by another `/command` failing, print the exact re-run string and ask before running it. Do not auto-run.

## Do not

- Hardcode any absolute kit path.
- Overwrite `AGENTS.md` / `CLAUDE.md` / `copilot-instructions.md` without `--overwrite-agents` + user opt-in.
- Answer the original `/command` freehand after setup.
- Apply without preview + explicit yes.
