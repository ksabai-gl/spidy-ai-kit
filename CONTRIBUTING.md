# Contributing to ai-context-kit

This kit is versioned like any shipped tool: changes to template packs, commands, or docs should bump
`context-kit/scaffold/package.json` and get a `CHANGELOG.md` entry.

## Versioning policy

| Change | Bump |
|---|---|
| Fix wording, a typo, or a script bug (no new files, no behavior change for consuming repos) | patch |
| Add a new command, doc, or template-pack file; add a new detection signal | minor |
| Remove or rename a command/doc; change a generated file's path; change protected-file behavior | major |

Bump the `version` in `context-kit/scaffold/package.json` and add a `CHANGELOG.md` entry in the same change.

## Adding or changing a template pack

1. **Shared first.** If a command or doc applies to every stack, add it under `template-packs/shared/`.
   Only add a pack-specific override when the content genuinely differs — see
   `template-packs/java-junit/.cursor/commands/quality-gate.md` for an example override, and
   `template-packs/dc-vitest/.cursor/commands/generate-e2e-tests.md` for an example N/A override.
2. **Backend short packs use fragments.** `dotnet`, `go`, `php`, `python`, `node-service`, and
   `node-library` compose commands from `fragments/backend/` via `pack-meta.json`
   (`"fragments": "backend"`). Edit shared backend command text under `fragments/backend/`; put
   stack-only blurbs (`BACKEND_SCOPE_LINE`, `UNIT_TEST_INTRO`; override `BACKEND_LABEL` / `COPILOT_STACK_LABEL` only when
   they differ from the pack id) in that pack’s `pack-meta.json`. Do not copy the same Cursor/Claude/Copilot
   bodies into each pack.
   See `fragments/backend/README.md`.
3. **Mirror across all three tools.** Every command needs `.cursor/commands/<name>.md`,
   `.claude/commands/<name>.md`, and `.github/prompts/<name>.prompt.md`.
   Copilot's `.prompt.md` has YAML frontmatter (`mode`, `description`). Claude's command has
   `description` frontmatter and the procedure, so the CLI and the IDE extension do not open
   `.cursor/commands/`. Cursor's command file has no frontmatter. A wrong filename in one of the three
   silently orphans that tool's version. `npm run validate` (see below) catches this. For backend short
   packs, the three tool mirrors live under `fragments/backend/{cursor,claude,github}/`.
   **Edit only the Cursor file, then run `npm run mirrors`.** It writes the Claude and Copilot bodies
   (each keeps its own front matter; Copilot gets plain ASCII punctuation). A new command still needs the
   two copies created once by hand. `npm run mirrors:check` lists copies that are out of date.
4. **Use existing template variables** (`{{REPO_NAME}}`, `{{PR_BASE}}`, `{{MANIFEST_FILE}}`, …) from
   `lib/generate.mjs` → `buildTemplateVars()` (plus pack-meta vars via `buildPackTemplateVars()`). Do not
   invent a new `{{VAR}}` without registering it — an unregistered variable renders literally as
   `{{VAR}}` in the generated file and fails validation.
5. **`pack-exclude.txt`** removes a shared file from a pack (one relative path per line) — use it for docs
   that don't apply (e.g. a JVM repo doesn't need `docs/testing/vitest.md`). Backend short packs inherit
   shared UI excludes from `fragments/backend/pack-exclude.txt`; add pack-local lines only for extras.
6. **Register the command** in that pack's `AGENTS.md` slash-command table (or `shared/AGENTS.md` /
   `fragments/backend/AGENTS.md.tpl` if the pack inherits it), in `docs/command-rules.md`'s next-step
   chain and benchmark-minimums table, and in `help.md` / `help.prompt.md`'s printed command list.
7. **Run the validator and golden tests** before opening a PR:

   ```powershell
   cd context-kit/scaffold
   npm run validate
   npm test
   ```

   Backend DRY packs are guarded by `lib/pack-output-golden.test.mjs` — rendered product output must stay
   byte-identical to the committed golden hashes unless you intentionally change emit. After an intentional
   change, refresh hashes with `npm run golden:update`.

8. **Do not hardcode org-specific values** (URLs, internal registries, repo names). Use `{{VAR}}` or
   `[CONFIRM]`; put org examples under `examples/<org>/` instead.

## Adding a skill

Skills (`context-kit/scaffold/skills/<id>/`) are different from commands: a command is user-invoked
(`/name`); a skill is auto-loaded by the tool when relevant, so its trigger description does the work a
slash-command name normally would.

1. Create `skills/<id>/claude.SKILL.md` — the source of truth. Frontmatter needs `name`, a `description`
   that states **when to use** and **when to skip** in plain language (this is what the model matches
   against), and `metadata: { version: 1.0.0 }`.
2. Add `skills/<id>/cursor.mdc` (frontmatter: `description`, `globs`, `alwaysApply: false`) and
   `skills/<id>/copilot.instructions.md` (frontmatter: `applyTo`, `description`) — both short, pointing back
   to the Claude file as source of truth (same pattern as `.claude/commands/*.md` mirrors).
3. Register the id in `lib/generate.mjs` → `KNOWN_SKILLS`, and add the detection condition that should
   suggest it in `lib/detect-profile.mjs` → `suggestedSkills`.
4. Run `npm run validate` — it checks the skill renders with no unresolved `{{VAR}}` and that all three
   tool files exist.
5. A skill is generated (not just suggested) once its id is in `KNOWN_SKILLS` **and** a profile's
   `suggestedSkills` includes it — same "skip if it already exists" behavior as commands, no `--force`
   needed to add a new one later.
6. The `ticket` skill applies to every stack, so it stays in `template-packs/shared`
   (`.claude/skills/ticket/`, `.cursor/rules/ticket.mdc`, `.github/instructions/ticket.instructions.md`).
   Do not move it into `scaffold/skills/`. That folder is only for skills a profile detects.

## Style

- Chat-facing command files follow the same discipline as `docs/command-rules.md`: preview → stop → apply,
  tables over prose, one `Next: /<command>` line at the end.
- Keep `AGENTS.md` templates lean — see
  [`context-kit/scaffold/template-packs/shared/docs/context-authoring-standards.md`](./context-kit/scaffold/template-packs/shared/docs/context-authoring-standards.md)
  for size and progressive-disclosure rules before adding new sections to the root template.
