# Sync context — {{REPO_NAME}}

Bare `/sync-context` does not call the model. Copy `node .cursor/scripts/run-sync-context.mjs`, or reply `/sync-context yes` and the hook runs it with `--apply`. `/sync-context address` starts the agent only after that script fails. The script does not overwrite `AGENTS.md`.

Update the AI context kit files (`.cursor/`, `.github/prompts/`, `.github/instructions/`, `.claude/`, `docs/command-rules.md`, `docs/examples/`, `skills-lock.json`) in **this repo only** from the latest kit templates. Never touches `AGENTS.md` / `CLAUDE.md` / `copilot-instructions.md` unless the user opts in.

Different from `/setup-context`:

| Command | Use |
|---|---|
| `/setup-context` | First-time install — no kit files present |
| `/sync-context` | Refresh — kit files already present, pull latest templates |
| `/sync-context-all` | Same, but for every repo under a root |

Follow [`docs/command-rules.md`](../../docs/command-rules.md) → **Slash command discipline**.

## Input

- `<repo-path>` **required** in multi-root workspaces (2+ folders). Full path, e.g. `C:\ICIMS\person-spa` or `D:\work\my-repo`. If workspace has exactly one folder, that folder is used. Never guess.

## Step 1 — Resolve kit path (never hardcode)

Same order as `/setup-context`:

1. `$env:AI_KIT_PATH`
2. `.ai-kit.json` (walk up), key `kitPath`
3. Sibling scan for `context-kit/scaffold/scaffold-ai-context.mjs`
4. **Ask** the user. Stop.

## Step 2 — Detect drift

Print a table:

| Item | Repo version | Kit version | Drift? |
|------|--------------|-------------|--------|
| `skills-lock.json` | X | Y | ✅ / ⚠️ |
| `.cursor/commands/*` | N files | M files | list missing / extra |
| `.github/prompts/*` | N | M | same basenames as Cursor; flag stubs / `*-generator` leftovers |
| `.github/instructions/*` | N | M | path-scoped Copilot rules |
| `.claude/commands/*` | N | M | ... |
| `docs/command-rules.md` | hash | hash | ✅ / ⚠️ |
| `docs/examples/good-vs-bad.md` | present / missing | present | ... |

## Step 3 — Preview

Print `Will update` and `Will skip`:

| Action | Path | Reason |
|--------|------|--------|
| update | `.cursor/commands/generate-code.md` | kit newer |
| new | `docs/examples/good-vs-bad.md` | missing locally |
| skip | `AGENTS.md` | user-owned |

Show exact command:

```
node <resolved-kit>/context-kit/scaffold/scaffold-ai-context.mjs --repo <this> --apply --force --confirm-overwrite
```

**Stop and confirm.** `yes` / `no` / `dry-run`.

## Step 4 — Apply

After `yes`, run the exact command. Print scaffold output.

## Step 5 — Verify

- Confirm updated files match kit versions.
- Spot-check: `.cursor/commands/generate-code.md` (and peers) still contain `## End every turn` / `## Benchmark` — sync must not drop Benchmark footers.
- Spot-check: `AGENTS.md` rule **12** (or equivalent) still says Benchmark every turn — if missing, re-sync from this kit (do not `--overwrite-agents` unless the user asked).
- Print one-line **Next**: usually resume the command the user was running.

## Do not

- Overwrite `AGENTS.md` / `CLAUDE.md` / `copilot-instructions.md` without explicit `--overwrite-agents` opt-in.
- Hardcode kit path.
- Apply without preview + `yes`.
- Touch user code under `src/`.
