---
description: Check this machine and repo are ready (Node, kit install and version, gh login, env names, production guard, rule drift). No model.
---

# Doctor

## Script first

`node <ai-kit>/scripts/run-doctor.mjs` — the whole command. No model. Read-only, offline; env variable **names** only, never values.

| You type      | What happens                                             |
| ------------- | -------------------------------------------------------- |
| `/doctor`     | prints the command to copy                               |
| `/doctor yes` | the hook runs it and prints PASS / WARN / FAIL per check |

Checks: Node version, installed kit older than the source (update warning), `gh` login, required env names, base URL not production, repo kind and rule files found, rule drift (`check-rule-drift.mjs`).

Exit: 0 ready · 1 a check failed · 2 usage error. Fix the first FAIL and re-run.
