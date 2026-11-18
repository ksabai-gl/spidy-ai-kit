---
description: Push code
---

# Push code — {{REPO_NAME}}

Bare `/push-code` does not call the model. Copy `node .cursor/scripts/run-push.mjs`, or reply `/push-code yes` and the hook runs it with `--apply`. `/push-code address` starts the agent only after that script fails. No merge and no `--force`.

Push the **current feature branch** to `origin`. Do **not** merge `origin/{{PR_BASE}}`. Do **not** open or merge a PR. After a successful push, the next command is `/create-pr`.

**Chat:** In the reply, only the Preview tables + branch + `git push` line. Do not paste git help or these rules.

## 1. Analyze file changes first (required)

Before the HARD GATE, list **what would go to origin**. Do not push yet.

```powershell
git branch --show-current
git status -sb
git diff --stat
git diff --name-only {{PR_BASE}}...HEAD
git log --oneline origin/{{PR_BASE}}..HEAD
```

If the branch already has an upstream, also: `git log --oneline @{u}..HEAD` and `git diff --name-only @{u}..HEAD`.

For **each** path, classify: **ticket** | **context/kit** | **report/md extra** | **junk** | **secret**.

### Ticket files (OK to push)

- `src/` (and tests next to the change) that this Jira actually touched
- `{{MANIFEST_FILE}}` / lockfile only if the ticket needed a dependency

### Do not push unless the user **explicitly** asked for a context/docs PR

- `AGENTS.md`, `CLAUDE.md`, `.cursor/`, `.claude/`, `.github/prompts/`, `.github/copilot-instructions.md`
- `docs/command-rules.md`, `docs/commands.md`, kit playbooks, classroom PDFs
- `.scaffold-ai-context/` (local receipt â€” often has a machine path)

### Never push

- `.env`, tokens, credentials, `mcp.json`
- `coverage/`, `coverage-scoped.txt`, `node_modules/`
- `docs/reports/` unless they asked to share that report
- Random / leftover `.md` that is not part of this ticket (notes, drafts, copied kit docs)
- Unrelated files from another ticket or `ai-adoption` mixed WIP

If **any** never-push or unasked kit/md file is **already in the commits** to push: **stop**. Do not `git push`. List the paths. Propose a new `feat/<TICKET>-â€¦` with **ticket-only** files. Do not create that branch until **yes**.

If extras are only **uncommitted**: do not `git add` them. Push only if the **commits** are already ticket-clean. Say the extras were left local.

If you cannot tell whether a `.md` belongs: **ask**, **stop**. Do not guess.

## HARD GATE

Show this Preview, then **stop**. Do not `git push` yet.

```
## Preview â€” stopping until you say yes

**Will push**
| Path | Class | Why |

**Will ignore / leave local / refuse**
| Path | Class | Why |

**Commits:** â€¦
**Command:** git push -u origin HEAD
```

The user can drop a path from â€œWill pushâ€, keep something local, or abort. Push **only** the â€œWill pushâ€ rows after **yes / apply / go**. If they change the list, do not push ignored files.

## Do not run if

- Current branch is **`{{PR_BASE}}`**. Stop. Ask for a `feat/<TICKET>-â€¦` branch.
- File analysis found kit/md/junk/secrets in the commits. Stop (see above).
- `git pull --ff-only` fails. Stop. Do not rebase or `--force`.

## After yes

1. `git fetch origin`
2. If this branch already has an upstream: `git pull --ff-only`
3. `git push -u origin HEAD` (no `--force`)
4. Print the remote URL of the branch. Tell them to run **`/create-pr`** next.

SSH timeout / permission error â†’ stop. Do not invent GitHub (`gh`). This org is Bitbucket.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear.

