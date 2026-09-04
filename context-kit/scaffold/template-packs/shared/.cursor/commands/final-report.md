# Final report â€” {{REPO_NAME}}

No file edits unless the user asks to save the report. Do not `git commit` or `git push`.

**Chat:** Fill the template below only. No extra sections. Summary = **one** short paragraph.

**Not a postmortem** (those are for incidents). This is the shareable delivery record before `/create-pr`.

## When to use

After `/generate-code` + tests (and e2e if this repo has them) **and** `/code-review`.

Order: tests â†’ `/quality-gate` â†’ `/code-review` â†’ **`/final-report`** â†’ `/push-code` â†’ `/create-pr`.

## Output (required)

```markdown
# Final report â€” <TICKET>

## Summary
One paragraph: problem â†’ change â†’ result.

## Scope delivered
- IN SCOPE done: â€¦
- LIMITED leftover: â€¦ (e.g. host SPA)
- OUT OF SCOPE (untouched): â€¦

## Changes
| File | What |

## Tests / validation
| Layer | Evidence | Result |
| Unit | path + coverage % | pass/fail |
| Component | path | pass/fail |
| E2e | path or N/A | |
| Lint / format / build | commands from `{{MANIFEST_FILE}}` | pass/fail **or** fail + explicit waive |
| Sonar / CI | pipeline result or N/A + evidence | |
| Manual QA | steps or N/A | |

## Metrics
Follow [docs/testing/quality-report.md](../../docs/testing/quality-report.md) â€” **actual** tables/charts only. Omit tokens unless the tool showed a count. Save `docs/reports/` so others can share it. No dummy numbers. No PDF library.

## Code review
Required **if** `/code-review` ran this session (it should have). Include:
- Date + scope (`git diff` paths vs base â€” ticket files only)
- Verdict (Approve / Request changes)
- Findings with `file:line` (only real items)
- High-signal repo checks you actually ran (`'test-utils'`, MSW, public vs internal, â€¦)

Do **not** paste `final-code-review-checklist.md` (that file is the review prompt, not the report).
If `/code-review` was skipped, **omit this section** â€” do not write N/A or invent findings.

## Risks / follow-ups
- â€¦

## Ready for PR
Yes | No â€” blockers: â€¦ (use the code-review verdict; if `/quality-gate` failed, only Yes if the user explicitly waived)
```

Ground in git diff + test output + the review that already ran. Mark guesses `[INFERRED â€” CONFIRM]`.

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) â€” only mark a test layer N/A if you checked this repo and this ticket (cite path or â€œno e2e in {{MANIFEST_FILE}}â€). Do not list leftover commands that do not apply.
