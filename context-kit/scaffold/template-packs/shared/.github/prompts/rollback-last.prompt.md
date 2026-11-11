---
mode: 'agent'
description: 'Undo file changes from the most recent /generate-code apply.'
---

# Rollback last - {{REPO_NAME}}

Undo the file changes from the **most recent `/generate-code` apply** in this session. Chat-only until user says yes.

Follow this command file. Open [`docs/command-rules.md`](../../docs/command-rules.md) only if a rule here is unclear.

## Turn 1 - Preview (stop)

Print **exactly these two sections**:

### 1. Will revert

| File | Change made | Revert action | Method |
|------|-------------|---------------|--------|
| `src/...` | edit | restore from `HEAD` | `git checkout HEAD -- <file>` |
| `src/...new.ts` | new (untracked) | delete | `Remove-Item <file>` |
| `src/...new.ts` | new (committed) | delete from working tree, keep in git history | `git rm <file>` + note |

Detect source of "last apply":

1. This chat session's `/generate-code` Turn 3 **Applied** table (preferred).
2. Fallback: `git status --porcelain` + `git diff --name-only` since branch base.
3. If neither is available -> **ask** which files to revert, list them, stop.

### 2. Will keep

| File | Why kept |
|------|----------|
| `src/...` | Not in the last `/generate-code` apply |
| `docs/...` | Manual edit, not from the command |

Then print:

> Reply `yes` to revert **Will revert** only. `no` cancels. `list <files>` to change the list.

**Stop.** Do not touch git.

## Turn 2 - Apply (after `yes`)

- For tracked edits: `git checkout HEAD -- <file>` (or `git restore <file>`).
- For untracked new files: delete the file (`Remove-Item`).
- For committed-in-this-session new files: `git rm <file>` and warn the user the commit still contains the file (they may want `git reset --soft HEAD~1` - do **not** do that automatically).
- **Never** `git reset --hard`, `git clean -fd`, or force-push.

## Turn 3 - Summary

Print:

### Reverted

| File | Result |
|------|--------|
| ... | ✅ restored / ✅ deleted / ❌ error |

### Next

- Recommended: re-run `/analyze-ticket` if the plan itself was wrong, or `/generate-code` with a corrected preview.

## Do not

- Revert files not listed in the preview.
- Touch `.git/`, stash, or remote refs.
- Continue if `git status` shows a merge/rebase in progress - stop and ask.
- Rewrite history (`reset --hard`, `push --force`).
