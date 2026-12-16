# Token optimizer

Three parts cut the tokens the kit's commands use. All three run locally, with no network and no AI model.

| Part                              | What it does                                                                                                                              | Where                                                                       |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **Token meter**                   | Logs the tokens of every Claude Code turn: per command, with sub-agents included. Measures only; it never blocks or changes a prompt.     | `~/.ai-kit/hooks/token-meter.mjs`, log in `~/.ai-kit/token-usage/log.jsonl` |
| **Read guard** (guardrails T1–T3) | Blocks reads that put a lot of text into the chat for little value, and says what to do instead. Reading part of a file is never blocked. | `~/.ai-kit/hooks/guardrails.mjs`                                            |
| **Review brief**                  | The code-review scan writes a compact brief beside its JSON. The reviewer reads the brief instead of the scan JSON and the whole PR diff. | `code-review/scripts/review-slices.mjs`                                     |

## Install, check, remove

```powershell
node install.mjs                  # meter and read guard are on by default (Claude Code)
/doctor                           # "Token meter  PASS  on — N turn(s) logged" and "Guardrails  PASS"
node install.mjs --no-token-meter # leave the meter out (and remove it if it is there)
node install.mjs --uninstall      # removes the kit, the guardrail hook and the meter
```

The installer adds one `UserPromptSubmit` and one `Stop` entry to `~/.claude/settings.json` for the meter. It backs the file up first (`settings.json.ai-kit-backup`) and never touches your own hooks.

## See where tokens go

```powershell
node ~/.ai-kit/hooks/token-meter.mjs --report             # last 30 days, per command
node ~/.ai-kit/hooks/token-meter.mjs --report --days 7 --json
```

| Column           | Meaning                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| Runs / Turns     | Times the command was typed / replies it took (a follow-up such as `yes pdf` counts to its command)           |
| Processed        | Cache read + new input + output for those turns                                                               |
| Cache read       | The model re-reading the conversation. Billed at a small fraction of new input                                |
| New input        | New text the model read: files, tool output, your messages. **This is what the read guard and the brief cut** |
| Output           | Text the model wrote                                                                                          |
| Sub-agent in+out | Input + output of sub-agents such as `pr-reviewer`                                                            |

The log stores the command name, repo folder name, model, time and token counts. It never stores prompt text.

## Read guard rules

| Id  | Blocks                                                                                                                                                                                                     | Instead                                                                                      |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| T1  | Reading a whole file of more than `largeFileLines` (1500) lines with Read, `cat`, `type` or `Get-Content`                                                                                                  | Grep for the symbol, then Read with offset/limit                                             |
| T2  | Reading a whole lockfile, minified / source-map / vendored / build output (`node_modules`, `dist`, `coverage`, `playwright-report`, `test-results` …), or a raw review file (`*-scan.json`, `*-scan.diff`) | Grep it; for a review, read `<scan>-brief.md`                                                |
| T3  | `gh pr diff` that prints the whole PR diff into the chat                                                                                                                                                   | Read the review brief; `gh pr diff --name-only`; or save the diff to a file and use `--show` |

`head`, `tail`, `Get-Content -TotalCount`, a pipe into `grep` / `Select-String`, and Read with a line range are all fine. Each rule can be set to `ask` or `off` in `~/.ai-kit/guardrails.json`:

```json
{ "rules": { "T1": "ask" }, "largeFileLines": 3000 }
```

## Review brief

`code-review-scan.mjs ... --json-out <scan.json>` now also writes:

- `<scan>-brief.md`: the scan facts (kind, lenses, CI, warnings), every hit grouped by rule, the shared files, and diff slices: ±8 lines around each Critical / High / Mandatory hit plus the changed lines of existing shared files, capped at 1200 lines. The files that were not sliced are listed with their added-line ranges.
- `<scan>.diff`: the diff the scan used.

With `--json-out` the scan prints a short summary (paths, kind, counts) instead of the whole JSON. Add `--print-json` for the old output.

To see any other changed range, with new-file line numbers:

```powershell
node ~/.ai-kit/code-review/scripts/review-slices.mjs --diff <scan>.diff --show tests/a.spec.ts:700-760
```

On a large PR measured while building this (50 files, about 17.9k added lines), the brief is 76 KB. The scan JSON is 180 KB and the diff is 791 KB.

## Limits

- The meter needs Claude Code's transcript. Cursor and Copilot keep using the older opt-in `--with-hooks` logging.
- The read guard stops a wasteful read before it happens. It cannot shorten a file that is already in the chat, or how much the model reasons.
- The brief is a map, not the verdict: the reviewer still samples the files in the "Not sliced" table.
