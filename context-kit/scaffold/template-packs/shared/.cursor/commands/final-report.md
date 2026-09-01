# Final report — {{REPO_NAME}}

No file edits unless the user asks to save the report. Do not `git commit` or `git push`.

**Chat:** Fill the template below only. No extra sections. Summary = **one** short paragraph.

**Not a postmortem** (those are for incidents). This is the shareable delivery record before `/create-pr`.

## When to use

After `/generate-code` + tests (and e2e if this repo has them) **and** `/code-review`.

Order: tests → `/quality-gate` → `/code-review` → **`/final-report`** → `/push-code` → `/create-pr`.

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
| Lint / format / build | commands from `package.json` | pass/fail **or** fail + explicit waive |
| Sonar / CI | pipeline result or N/A + evidence | |
| Manual QA | steps or N/A | |

## Metrics
Follow [docs/testing/quality-report.md](../../docs/testing/quality-report.md) — **actual** tables/charts only. Omit tokens unless the tool showed a count. Save `docs/reports/` so others can share it. No dummy numbers. No PDF library.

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
Yes | No — blockers: … (use the code-review verdict; if `/quality-gate` failed, only Yes if the user explicitly waived)
```

Ground in git diff + test output + the review that already ran. Mark guesses `[INFERRED — CONFIRM]`.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — only mark a test layer N/A if you checked this repo and this ticket (cite path or “no e2e in package.json”). Do not list leftover commands that do not apply.
