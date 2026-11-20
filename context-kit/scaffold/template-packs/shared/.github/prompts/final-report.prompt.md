---
mode: 'agent'
description: 'Final ticket report. Script writes the PDF. No model.'
---

# Final report - {{REPO_NAME}}

The script does this. The model does not.

`/final-report` prints the short chat and does not write a file. `/final-report yes` writes `docs/reports/<TICKET>-final-report.md` and the PDF beside it. Do not commit or push.

Chat only:

| Item | What |
|---|---|
| Ticket | key |
| Result | one line |
| Gate | pass, fail, or not run |

| File | Change |
|---|---|
| path | one change |

```
Reply yes to create the PDF.
Next: /commit
```

The PDF holds the plan, the changed files, the quality-gate rows, the test rows, and the token table. A missing number stays blank. No chart library. `md-to-pdf` may download once when you reply `yes`.
