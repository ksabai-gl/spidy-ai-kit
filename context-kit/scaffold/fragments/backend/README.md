# Backend command fragments

Source of truth for the short backend packs: `dotnet`, `go`, `php`, `python`,
`node-service`, `node-library`.

## Layout

| Path | Emits as |
|------|----------|
| `AGENTS.md.tpl` | `AGENTS.md` (after pack-meta + profile vars) |
| `pack-exclude.txt` | _(not emitted — merged into pack excludes)_ |
| `cursor/*.md` | `.cursor/commands/*.md` |
| `cursor/*.md.tpl` | `.cursor/commands/*.md` (after pack-meta + profile vars) |
| `claude/*.md` | `.claude/commands/*.md` |
| `github/*.prompt.md.tpl` | `.github/prompts/*.prompt.md` |

## How to edit

1. Change shared backend command text / `AGENTS.md` here (not under each pack).
2. Put stack-only blurbs in that pack’s `pack-meta.json` (`BACKEND_SCOPE_LINE`,
   `UNIT_TEST_INTRO`; override `BACKEND_LABEL` / `COPILOT_STACK_LABEL` only when
   they differ from the pack id).
3. Add pack-only exclude paths in that pack’s `pack-exclude.txt` if needed;
   shared UI excludes live in this folder’s `pack-exclude.txt`.
4. Run `npm test` (pack-output golden) and `npm run validate` from
   `context-kit/scaffold/`. After an intentional emit change, refresh hashes with
   `npm run golden:update`.

Do not leave this tree unwired — `listPackFiles` in `lib/generate.mjs` composes
these fragments when `pack-meta.json` has `"fragments": "backend"`.
