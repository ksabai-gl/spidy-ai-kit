# Quality gate — {{REPO_NAME}}

**Follow** [`.cursor/commands/quality-gate.md`](../../.cursor/commands/quality-gate.md).

Live `{{MANIFEST_FILE}}` commands only — pytest, lint (ruff/flake8/black/pylint if declared), and
`databricks bundle validate` if `databricks.yml` exists. Report pass/fail per diff scope. **Stop** if
anything fails; do not fix without approval. Never run `databricks bundle deploy`.
