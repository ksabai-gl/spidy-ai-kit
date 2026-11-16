# Backend command fragments

Source of truth for the short backend packs: `dotnet`, `go`, `php`, `python`,
`node-service`, `node-library`.

## Layout

| Path | Emits as |
|------|----------|
| `cursor/*.md` | `.cursor/commands/*.md` |
| `cursor/*.md.tpl` | `.cursor/commands/*.md` (after pack-meta + profile vars) |
| `claude/*.md` | `.claude/commands/*.md` |
| `github/*.prompt.md.tpl` | `.github/prompts/*.prompt.md` |

## How to edit

1. Change shared backend command text here (not under each pack).
2. Put stack-only blurbs in that pack’s `pack-meta.json` (`BACKEND_LABEL`,
   `BACKEND_SCOPE_LINE`, `UNIT_TEST_INTRO`, `COPILOT_STACK_LABEL`).
3. Run `npm test` (pack-output golden) and `npm run validate` from
   `context-kit/scaffold/`.

Do not leave this tree unwired — `listPackFiles` in `lib/generate.mjs` composes
these fragments when `pack-meta.json` has `"fragments": "backend"`.
