# Contributing

Edit the sources in this repo, never the installed copies in `~/.ai-kit`, `~/.claude` or `~/.cursor`.

## Where things live

| Change             | Edit                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Slash command      | `commands/<name>.md` (front matter `description`, â‰¤ 8 KB)                                                                                  |
| Agent              | `agents/<name>.md` (â‰¤ 6 KB)                                                                                                                |
| generic rule      | `rules/generic-*.md`, then the review overlay `code-review/cursor/skills/code-review/overlays/generic.md` if a check is added or removed |
| Deterministic step | `scripts/run-*.mjs`, with a test in `tests/`                                                                                               |
| Code-review kit    | `code-review/`                                                                                                                             |

Refer to kit files as `<ai-kit>/<path>`; the installer renders it to the installed absolute path. Never write a repo-relative `.cursor/scripts/` style path.

## Rules for changes

- Hybrid model: a deterministic step is a script, not prose for the model. See `docs/hybrid-model.md`.
- Keep the generic rules consistent with the source `AGENTS.md` of `kc-app-testing` and `kc-api-testing`.
- No org-specific values, no secrets, no personal answers.
- Register a new command in `docs/command-rules.md` (next-step chain), `docs/commands.md` and the `/help` list in `scripts/run-help.mjs`.

## Versioning

| Change                                             | Bump  |
| -------------------------------------------------- | ----- |
| Wording, typo, script bug                          | patch |
| New command, rule, script                          | minor |
| Remove or rename a command; change installed paths | major |

Update `package.json` and add a `CHANGELOG.md` entry.

## Before a PR

```powershell
npm run validate
npm test
```

Tests must use temp homes (`AI_KIT_HOME`, `CLAUDE_HOME`, `CURSOR_HOME`, `AI_KIT_USER_HOME`); never install into a real home from a test or a script.

