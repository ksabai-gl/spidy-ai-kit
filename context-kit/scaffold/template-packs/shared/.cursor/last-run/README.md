# Last-run script output (local)

`run-tests.mjs` and `run-quality-gate.mjs` write `tests.json` / `quality-gate.json` here after every run —
command, exit code, duration, and (for a fail) the real output. No LLM involved in writing these.

`address` on the command that failed reads this folder, so a failure can be fixed **without re-pasting terminal output**, even in
a fresh chat.

- **Do not commit** these files (gitignored except this README).
- Contents come from your own terminal — check before sharing if output could contain secrets/env dumps.
