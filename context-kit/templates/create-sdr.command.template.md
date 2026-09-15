# Create SDR — {{REPO_NAME}}

Produce a **Solution Design Record (SDR)** from Jira / PRD / notes. Developer runs `/create-sdr`.

Ground in [`AGENTS.md`](../../AGENTS.md) and relevant scoped `AGENTS.md` files.

**Follow** the scaffolded command: `.cursor/commands/create-sdr.md`.

**Required structure:** [`sdr.template.md`](./sdr.template.md) (scaffolded: `docs/architecture/sdr.template.md`).

## Rules

- **Two turns:** reading (repos + evidence) → stop → full SDR after **yes**.
- Analyze this repo + open linked workspace roots; cite paths for Ingredients / APIs / DB / diagrams.
- No production code — design document only.
- Mark guesses `[INFERRED — CONFIRM]`.
- Mermaid C4/overview + sequence diagrams grounded in real call paths when found.
- Save under `docs/architecture/` when asked.

## Jira / PRD / notes

<!-- Paste below. -->
