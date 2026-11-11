# Analyze repo — {{REPO_NAME}}

Follow [`.cursor/commands/analyze-repo.md`](../../.cursor/commands/analyze-repo.md). Open [`docs/command-rules.md`](../../docs/command-rules.md) only if a rule here is unclear.

- **User input only.** Do exactly what they asked. Confirm (`yes`) before clone/add/write. No hallucination, no extra sections.
- **No Jira. No code.** Ticket → `/analyze-ticket`. Design → `/create-sdr`.
- Path only → ask `A) stack` / `B) find component` / `C) compare` / `D) ticket` / `skip`. Stop.
- Path + question → **only** tables that match that question.
- Other Git repo only on Bitbucket → **name it, stop, wait**. Clone only after user **yes**. Never auto-clone. Never invent remotes.
- Next command only if they asked; else `(none)`.
