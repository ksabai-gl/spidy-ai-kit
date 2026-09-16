# Final report — {{REPO_NAME}}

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
Follow [docs/testing/quality-report.md](../../docs/testing/quality-report.md) — **actual** tables/charts only. Omit tokens unless the user pasted a count from Cursor Usage. Save `docs/reports/` so others can share it. No dummy numbers. No PDF library.

## Usage this chat (per chat — not per command)
This Agent thread only. One ticket should stay in **one chat**. Do **not** invent tokens or durations.

**Duration this chat** = sum of each command Benchmark **Duration** in this chat (only rows with Started + Ended). List each command; if a command has `not measured`, exclude it from the sum and say so. Do not use a guessed wall-clock instead of the sum.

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
| Tokens this chat    | _paste from Cursor Usage Summary for this chat_ |
| Usage               | https://cursor.com/dashboard/usage |

### Per command (from this chat’s Benchmarks)
| Command | Model / mode | Duration | Tokens |
|---------|--------------|----------|--------|
| /analyze-ticket T1 | Auto | 1m 20s | _paste_ |
| /generate-code | Auto | 4m 02s | _paste_ |
| **Total** | | **5m 22s** | _paste chat total_ |
```

**Model / mode:** Only if this session showed it; else `not shown — check model picker or https://cursor.com/dashboard/usage`. Never guess Auto vs Claude vs Grok.

Settings: **Cursor Settings → Agents → Usage Summary → Always**. Paste the **chat total** into Tokens.

## Code review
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

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — only mark a test layer N/A if you checked this repo and this ticket (cite path or “no e2e in package.json”). Do not list leftover commands that do not apply.
