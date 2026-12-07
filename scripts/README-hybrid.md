# Hybrid scripts (script first, model only for judgement)

All scripts: Node >= 18, ESM, zero dependencies, read-only on the target repo, no network
(except `gh auth status` in the doctor). They print env variable NAMES only, never values, and
redact secret-looking snippets.

Exit codes (all scripts): `0` ok, `1` findings / failing checks, `2` usage or prerequisite error.
Every script accepts `--json` (where listed) for machine-readable output.

| Script | Purpose | Flags |
|---|---|---|
| `run-context.mjs` | Context pack run first in every command: repo kind, rules, git, runner, base URL host, scripts, inventory, env names. Cached by git HEAD + dirty hash + rules mtime + kit version under `<AI_KIT_HOME or ~/.ai-kit>/cache/`. | `--repo --json --no-cache --base --max-bytes` |
| `check-rules.mjs` | Mechanical rule checks (C-/U-/A- ids) before and after the model writes. Baseline mode reports only new findings. Limits: 400 files, 25 findings per file, 150 shown. | `--repo --files --staged --kind --baseline --before --after --strict --json --max-findings` |
| `check-rule-drift.mjs` | Compares a repo `AGENTS.md` with the global rules: missing pointer (warn), overlap (warn), contradiction (fail). Compare mode diffs two rule dirs. | `--repo --rules-dir --kind --min-run --json`, or `--rules-a <dir> --rules-b <dir>` |
| `run-doctor.mjs` | Setup health table: Node, kit install, GitHub CLI, git repo, rules, repo kind, env names, target host (FAIL on production, WARN on unknown), rule drift. Exit 1 only on FAIL. | `--repo --json` |
| `run-qa-defects.mjs` | API repos: audits `src/modules/*/known-defects.ts` (now-passing, stale TC ids, missing/weak signature, no tests, no ticket) against a Playwright JSON report or `reports/known-defects.md`. | `--repo --report --json` |

## JSON shapes (top-level keys)

- run-context: `kind, evidence, git{branch,base,counts,changed}, agentsMd, rules, runner, baseUrl, scripts, inventory, env`
- check-rules: `kind, filesScanned, findings[{rule,file,line,severity,snippet}], totals, truncated`
- check-rule-drift: `kind, agentsMd, rulesDir, notes, findings[{type,severity,ruleId?,line?,detail}]`
- run-doctor: `ok, kind, rows[{check,status,detail,fix}], totals{pass,warn,fail}`
- run-qa-defects: `ok, report, rows[{id,kind,flags[]}], totals{stale,noSignature,weakSignature,nowPassing,...}`

## Guardrails

- Host classification: `prod` / `nonprod` / `unknown`; override with `KC_PROD_HOSTS` / `KC_NONPROD_HOSTS`.
- Comments and strings are masked before pattern checks, to avoid false positives.
- Context output is capped (default 3000 bytes in markdown; changed files 200; inventory 25).
- Rule selection: nearest `AGENTS.md` wins; else UI / API by repo layout; else generic (core rules only).

Tests: `node --test tests/run-context.test.mjs tests/check-rules.test.mjs tests/run-doctor.test.mjs tests/check-rule-drift.test.mjs tests/run-qa-defects.test.mjs`
