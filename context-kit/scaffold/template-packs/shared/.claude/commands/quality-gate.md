# Quality gate — {{REPO_NAME}}

**Follow** [`.cursor/commands/quality-gate.md`](../../.cursor/commands/quality-gate.md).

**Terminal-first:** `node .cursor/scripts/run-quality-gate.mjs --base {{PR_BASE}}` — paste output; exit codes decide pass/fail.

**Diff scope:** added/modified files only — `git diff --name-only {{PR_BASE}}...HEAD` first; skip checks with no changed inputs. Do not fail or fix outside the diff.

**Separate from `/code-review`.** Re-read `package.json` now (scripts can change). Run in-scope lint / format / test / build + dependency advisories when lockfiles changed (high/critical, **60s max**). Report pass/fail.

If anything fails: show the table + proposed fixes → **stop**. **Fix** only after **yes / apply / go**. **Continue despite fail** only if they say so **explicitly** (“continue anyway”). `yes` alone = fix, not waive. Do not invent Prettier, `sonar-scanner`, or Veracode. Audit timeout = skipped, not fail.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear.
