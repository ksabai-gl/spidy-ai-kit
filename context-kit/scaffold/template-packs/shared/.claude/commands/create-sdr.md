# Create SDR — {{REPO_NAME}}

Follow [`.cursor/commands/create-sdr.md`](../../.cursor/commands/create-sdr.md). Open [`docs/command-rules.md`](../../docs/command-rules.md) only if a rule here is unclear.

- **Turn 1:** ticket + repos analyzed + what exists today + gaps. Tables only. Stop.
- **Turn 2:** full SDR from [docs/architecture/sdr.template.md](../../docs/architecture/sdr.template.md) after **yes**. **Always save** `docs/architecture/<TICKET>-sdr.md` and generate `.pdf` via `node .cursor/scripts/md-to-pdf.mjs`. No product code.
- Analyze this repo and any **open** linked workspace roots; cite paths; do not invent.
- Mermaid for architecture + sequence diagrams grounded in real call paths when found.
