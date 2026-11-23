---
mode: 'agent'
description: 'Bare /quality-gate prints the terminal command. yes runs the script. Agent only on address.'
---

# Quality gate - {{REPO_NAME}}

**Separate from `/code-review`.** Real terminal scripts decide pass/fail. Ticket review is `/code-review`.

Follow [validation-gate.md](../../docs/testing/validation-gate.md).

## Token-saving (automatic)

**Bare `/quality-gate`** is blocked by `.cursor/hooks/token-usage-before-prompt.mjs` **before the model runs** (no history tax). The hook tells you to run:

```powershell
node .cursor/scripts/run-quality-gate.mjs --base {{PR_BASE}}
```

| You type | What happens |
|----------|----------------|
| `/quality-gate` | Hook prints the terminal command. No model turn. Copy it, or reply `yes` |
| `/quality-gate yes` | Hook runs `run-quality-gate.mjs`. No model turn |
| `/quality-gate address` | Read `.cursor/last-run/quality-gate.json`. Preview fixes, then wait. Do not re-run the script. |

Prefer the IDE terminal. The Agent starts only for `address`.

## When Agent is allowed

**Exit codes win.** No essays. Do not invent pass/fail.

1. If output was pasted -> the hook already kept the model off. Failures wait for `/quality-gate address`
2. If user said `yes` -> the hook already ran the script. Report that output. Do not run it again
3. Pass or fail, end with `Next: /quality-gate address or /code-review`
4. **FAIL** -> Proposed fixes Preview -> stop (fix only after `yes`; waive only on explicit "continue anyway")

After fixes: tell the user to reply `/quality-gate yes` again (the hook re-runs the script).

## Diff scope

Changed files only: staged, unstaged, untracked, and commits vs `{{PR_BASE}}`. Staged-only is not enough. Do not check unchanged files.

## Report

Print this table. A skip must fill Why.

| Check | Result | Why |
|---|---|---|
| name | pass, fail, or skipped | reason |

Then one suggestion and `Next: /quality-gate address or /code-review`, on pass and on fail. No changed files is not a pass.

## Scripts - live `package.json`

{{QUALITY_GATE_CHECKLIST}}

The script reads whatever manifest this repo has (`package.json`, `pom.xml`, Gradle, `go.mod`, `Cargo.toml`, `pyproject.toml`, a `.csproj`, `composer.json`, `Gemfile`, or `Makefile`) and runs that language's lint, format, and typecheck. For Node, lint runs only the `lint` script. Format runs only a check script (`format:check`, `prettier:check`, or a `format` / `prettier` script that already contains `--check`). It does not run `prettier --write`, `lint:fix`, or its own ESLint or Prettier file list. A missing script is skipped, not a failure. The script does not install anything. A script that exists and fails makes the gate fail. Test and build stay on this gate.

## End every turn (required)

## Benchmark

Run `node .cursor/hooks/token-usage-summarize.mjs --command /quality-gate --latest`. Paste only the rows it prints. If it prints no token rows, omit them. Do not add Files read, Searches, Started, Ended, or Duration. Do not invent numbers.
