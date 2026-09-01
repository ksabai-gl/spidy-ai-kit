# Quality gate — {{REPO_NAME}}

**Follow** [`.cursor/commands/quality-gate.md`](../../.cursor/commands/quality-gate.md).

**Separate from `/code-review`.** Re-read `package.json` now (scripts can change). Run lint / format-if-present / test / build + **dependency advisories** (high/critical, **60s max**). Report pass/fail.

If anything fails: show the table + proposed fixes → **stop**. **Fix** only after **yes / apply / go**. **Continue despite fail** only if they say so **explicitly** (“continue anyway”). `yes` alone = fix, not waive. Do not invent Prettier, `sonar-scanner`, or Veracode. Audit timeout = skipped, not fail.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md)
