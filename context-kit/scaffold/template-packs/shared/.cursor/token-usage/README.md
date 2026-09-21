# Token usage log (local)

Cursor hooks write `current.json`, `log.jsonl`, and `last-turn.json` here.

- **Do not commit** measurements (this folder’s contents are gitignored except this README).
- For Benchmark: `node .cursor/hooks/token-usage-summarize.mjs --command /<name> --latest` → paste the two Tokens lines **into** the Benchmark table.
- Rules: [docs/testing/token-usage.md](../../docs/testing/token-usage.md)
