# Token usage log (local)

Cursor hooks write `current.json`, `log.jsonl`, and `last-turn.json` here.

Claude Code and VS Code Copilot Agent hooks use the **same** folder (via `.cursor/hooks/token-usage-host-*.mjs`).

- **Do not commit** measurements (this folder’s contents are gitignored except this README).
- For Benchmark: `node .cursor/hooks/token-usage-summarize.mjs --command /<name> --latest` → paste **input / output / this command** (not chat total).
- For `/final-report` chat total: `node .cursor/hooks/token-usage-summarize.mjs`
- Rules: [docs/testing/token-usage.md](../../docs/testing/token-usage.md)
