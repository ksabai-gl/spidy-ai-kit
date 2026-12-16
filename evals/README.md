# Review evals

Small, model-free checks that a finished review is still good after you change the kit. Run the review, then score the run folder.

```powershell
node scripts/run-evals.mjs --list --cases-dir <your cases folder>
node scripts/run-evals.mjs --case <id> --run-dir <review run folder> --cases-dir <your cases folder>
node scripts/run-evals.mjs --case <id> --run-dir <run-a> --run-dir <run-b> --run-dir <run-c>   # repeat runs, mean recall
```

`--run-dir` is the folder the review wrote (`<reports>/<repo>/pr-<n>/run-<n>`). Set `AI_KIT_EVALS_DIR` once instead of passing `--cases-dir`.

## What it checks

| Check                                                                    | Hard? |
| ------------------------------------------------------------------------ | ----- |
| Known defects found (recall ≥ `minRecall`)                               | yes   |
| Every finding cites `path:line`                                          | yes   |
| Findings sit on added lines of the head (needs the scan JSON)            | yes   |
| Critical/High quote the code                                             | yes   |
| No finding on `mustNotFlag` files; count under `maxFindings` (clean PRs) | yes   |
| Merge recommendation, score = formula                                    | yes   |
| PDF (or HTML when no PDF) and PR summary exist (with `--run-dir`)        | yes   |
| Chat reply short, no code fences (with `--chat <file>`)                  | yes   |
| Duplicate findings                                                       | warn  |

It also prints the token meter average for recent `pr-code-review` turns next to `baselineTokens`.

## Adding a case

Your cases hold real repo paths, so keep them in your own folder, not in the kit. Copy `golden/example.json` there. List 3–8 defects (`file`, `lines`, `severity`). For a clean PR set `"expect": []` and `maxFindings`. Keep `"status": "seed"` until a person has confirmed each defect, then set `"confirmed"`. Run each case 2–3 times: model output varies.

## Limits

Recall is only as good as the golden list; findings the list does not know about are not counted as wrong, only checked for location and evidence. Use it before a kit release, not in CI.

`npm run evals -- --list --cases-dir <folder>` works too (arguments go after `--`).
