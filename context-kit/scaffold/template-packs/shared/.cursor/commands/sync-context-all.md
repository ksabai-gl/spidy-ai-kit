# Sync context — all repos

Bare `/sync-context-all` does not call the model. Copy `node .cursor/scripts/run-sync-context-all.mjs`, or reply `/sync-context-all yes` and the hook runs it with `--apply`. Pass a root as `/sync-context-all <repos-root>`. `/sync-context-all address` starts the agent only after that script fails. Repos without kit files are skipped — run `/setup-context` there. The script does not overwrite `AGENTS.md`.

Update the AI context kit files in **every repo** under a root folder.

Different from `/sync-context`:

| Command | Scope |
|---|---|
| `/sync-context` | This repo only |
| `/sync-context-all` | Every repo under `<repos-root>` |

Follow [`docs/command-rules.md`](../../docs/command-rules.md) → **Slash command discipline**.

## Step 1 — Resolve paths (never hardcode)

**Kit path** (same as `/setup-context`):

1. `$env:AI_KIT_PATH`
2. `.ai-kit.json` (walk up)
3. Sibling scan
4. Ask user

**Repos root**:

1. Arg to command: `/sync-context-all <repos-root>`
2. `$env:AI_CONTEXT_REPOS_ROOT`
3. Parent of current repo
4. Ask user. Stop.

## Step 2 — List target repos

Scan `<repos-root>` for direct child folders that contain **at least one** of: `package.json`, `pom.xml`, `build.gradle`, `settings.gradle`, `pyproject.toml`.

Print:

| Repo | Has kit? | Kit version | Action |
|------|----------|-------------|--------|
| person-spa | yes | v1.3 | update to v1.4 |
| person-dc | no | — | skip (no kit — user runs `/setup-context` there) |
| ai-kit | — | — | skip (kit itself) |
| ai-context-kit | — | — | skip (kit itself) |
| non-code-folder | no build manifest | — | skip |

## Step 3 — Preview

Print counts + exact command:

```
node <kit>/context-kit/scaffold/rescaffold-all.ps1 -ReposRoot <root> -Apply -Force
```

or PowerShell equivalent. Show which repos are **in** and which are **skipped**, with reason.

**Stop and confirm.** `yes` / `no` / `dry-run` / `only <repo1,repo2>`.

## Step 4 — Apply

After `yes`, run the exact command. Stream per-repo output.

## Step 5 — Report

Print per-repo result table:

| Repo | Result | Files updated | Errors |
|------|--------|---------------|--------|
| person-spa | ✅ | 42 | 0 |
| job-spa | ⚠️ | 40 | 1 (AGENTS.md protected — expected) |
| some-repo | ❌ | 0 | scaffold failed — see output |

Print one-line **Next**: usually nothing (user resumes normal work).

## Do not

- Overwrite `AGENTS.md` / `CLAUDE.md` / `copilot-instructions.md` unless user passes `--overwrite-agents` (with a second explicit confirmation).
- Hardcode kit or repos-root path.
- Apply without preview + `yes`.
- Continue past a repo that fails — report and stop unless user said `continue-on-error`.
- Touch user code under `src/` in any repo.
