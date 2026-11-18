---
description: Final report
---

# Final report — {{REPO_NAME}}

Bare `/final-report` does not call the model. Copy `node .cursor/scripts/run-final-report.mjs`, or reply `/final-report yes` and the hook runs that script. `/final-report address` starts the agent only when you want a written summary beyond the script output. The script prints changed files and token-log numbers. It does not invent a summary.

No file edits unless the user asks to save the report. Do not `git commit` or `git push`.

**Not a postmortem** (those are for incidents). This is the shareable delivery record before `/create-pr`.

## When to use

After `/generate-code` + tests (and e2e if this repo has them) **and** `/code-review`.

Order: tests → `/code-review` → **`/final-report`** → `/create-pr`.

## Output (required)

```markdown
# Final report — <TICKET>

## Summary
One paragraph: problem → change → result.

## Scope delivered
- IN SCOPE done: …
- LIMITED leftover: … (e.g. host SPA)
- OUT OF SCOPE (untouched): …

## Changes
| File | What |

## Tests / validation
| Layer | Evidence | Result |
| Unit | path + coverage % | pass/fail |
| Component | path | pass/fail |
| E2e | path or N/A | |
| Lint / build | commands | pass/fail |
| Manual QA | steps or N/A | |

## Metrics
Follow [docs/testing/quality-report.md](../../docs/testing/quality-report.md) — **actual** tables/charts only. Save `docs/reports/` so others can share it. No dummy numbers. No PDF library.

**Token usage by command (preferred):** run `node .cursor/hooks/token-usage-summarize.mjs` and paste the table (see [docs/testing/token-usage.md](../../docs/testing/token-usage.md)). If the log has no measured token fields, **omit** that table — do not invent.

## Usage this chat (per chat — not per command)
This Agent thread only. Do **not** invent tokens or durations.

**Duration this chat** = sum of each command Benchmark **Duration** in this chat (only rows with Started + Ended). List each command; if a command has `not measured`, exclude it from the sum and say so.

```
## Benchmark — this chat
| Metric              | Value |
|---------------------|-------|
| Model / mode        | Auto / Claude / Grok / … (if switched: `Auto → Claude`) |
| Commands this chat  | e.g. analyze-ticket T1, generate-code, quality-gate |
| MCP used            | Jira / Confluence / Figma / none (only what this chat called) |
| Files changed       | unique paths written this chat |
| Approval stops      | how many preview → yes waits |
| First started       | earliest Started in this chat |
| Last ended          | this /final-report Ended |
| Duration this chat  | sum of measured command Durations (Xm Ys) |
| Tokens (chat total) | <sum from token-usage-summarize — omit if unmeasured> |

### Per command (from this chat’s Benchmarks + hook log)
| Command | Model / mode | Duration | Input | Output | Total |
|---------|--------------|----------|------:|-------:|------:|
| /analyze-ticket T1 | Auto | 1m 20s | 12000 | 800 | 12800 |
| /generate-code | Auto | 4m 02s | 45000 | 2000 | 47000 |
| **chat total** | | **5m 22s** | | | **59800** |
```

**Model / mode:** Prefer stop-hook log / summarize (`composer-2.5-fast`, …). Else Cursor model picker. **Never** write `Agent`. If unknown: `not shown — check model picker`.

**Duration:** sum of each command’s exact `Xm Ys` only (never `<1m` rows).

**Tokens:** run `node .cursor/hooks/token-usage-summarize.mjs` (Input / Output / Total per command + **chat total**). Per-command Benchmarks only have input / output / this command — chat total lives **here** only. No Usage URL.
Required **if** `/code-review` ran this session (it should have). Include:
- Date + scope (`git diff` paths vs base — ticket files only)
- Verdict (Approve / Request changes)
- Findings with `file:line` (only real items)
- High-signal repo checks you actually ran (`'test-utils'`, MSW, public vs internal, …)

Do **not** paste `final-code-review-checklist.md` (that file is the review prompt, not the report).
If `/code-review` was skipped, **omit this section** — do not write N/A or invent findings.

## Risks / follow-ups
- …

## Ready for PR
Yes | No — blockers: … (use the code-review verdict)
```

Ground in git diff + test output + the review that already ran. Mark guesses `[INFERRED — CONFIRM]`.

**Before you act:** Follow this command file. Open [docs/command-rules.md](../../docs/command-rules.md) only if a rule here is unclear. — only mark a test layer N/A if you checked this repo and this ticket (cite path or “no e2e in package.json”). Do not list leftover commands that do not apply.
