# Changelog — ai-context-kit

All notable changes to this kit are recorded here. Versions track the scaffold tool and template packs
(`context-kit/scaffold/package.json`), not any individual repo the kit has scaffolded.

## [Unreleased]

## [1.3.0]

### Changed

- **Backend short packs are DRY via `fragments/backend/`.** `dotnet`, `go`, `php`, `python`,
  `node-service`, and `node-library` no longer ship duplicate Cursor/Claude/Copilot command bodies.
  `listPackFiles` composes `shared` → `fragments/<id>` → pack overrides; `AGENTS.md` and
  `pack-exclude.txt` for those packs come from `fragments/backend/`; stack blurbs live in
  `pack-meta.json`. `BACKEND_LABEL` and `COPILOT_STACK_LABEL` default to the pack id when omitted.
  Scaffolded product output is unchanged (guarded by `lib/pack-output-golden.test.mjs`).
- **`validate-kit` skill mirror check** skips only the allowlisted Copilot-only instruction ids
  `api`, `components`, `hooks`, `stories`, and `tests`. Every other skill id must have all three
  tool files (Claude / Cursor / Copilot).
- **`pack-meta.json` errors fail validate.** Invalid JSON, a `vars` key that clashes with a profile
  template var, or a missing `fragments/<id>` directory are reported as `npm run validate` failures.
- **Phase A (DRY): integration scripts SoT is `tools/ai-kit/` only.** `context-kit/scripts/*.mjs` are thin forwarders/re-exports so ai-kit clone paths still work. Legacy `context-kit/templates/` moved to `context-kit/_archive/templates/` (unused by scaffold). Golden hashes + tests guard that scaffolded `tools/ai-kit` bytes stay unchanged (`lib/tools-ai-kit-golden.test.mjs`).
- **`docs/command-rules.md` slimmed (~half the tokens).** Same policy: scope 0.A–0.H, preview gate, next-step chain, slash-command discipline. Long Wrong/Right catalog moved to `docs/examples/good-vs-bad.md`. Benchmark kept as one short table (command footers still have the full paste steps). Commands still follow this file.
- Generated `/create-pr` and `/create-sdr` packs no longer hardcode an iCIMS Bitbucket host or Confluence page. Host comes from `git remote` or `BITBUCKET_HOST`. Org names stay in `examples/icims/`.

### Added

- **`npm run golden:update`** in `context-kit/scaffold` refreshes `lib/pack-output-golden-hashes.json`
  after an intentional emit change (`node lib/pack-output-golden.test.mjs --update-golden`; works on
  Windows cmd and PowerShell).
- **Claude Code CLI and the IDE extension use the same procedures as Cursor.** `.claude/commands/` holds the steps, with a `description` frontmatter. The `ticket` skill ships from the shared pack for every stack. Backend short packs keep that procedure in `fragments/backend/claude/`, with `{{BACKEND_LABEL}}` and `{{BACKEND_SCOPE_LINE}}` for the stack line. Do not point Claude at `.cursor/commands/`.
- **Detection tests** lock the stack choice: a React repo stays Node, a Java repo stays Java, PHP is selected only when `composer.json` is the stack, and Python or Databricks uses `python-pytest` and asks when Node is also present.
- **`/commit` prechecks before the file list.** Calling `/commit` runs lint, `format:check` / `prettier:check`, and `typecheck` / `type-check` / `check-types` from `package.json`, then lists Will commit and Will leave out. Nothing is committed until `/commit yes`. A failed check does not commit. If lint, format, or typecheck is missing, the output prints a copy-paste install command (`npm install -D eslint prettier` or `npm install -D typescript`, or the yarn/pnpm form) and the user can run it or skip. The kit does not install them.
- **`/setup-context` / `/sync-context` / `/sync-context-all` are scripts.** Bare command prints the copy-paste line. `yes` runs it. No model unless `address` after a failure. `/setup-context` lists child repos under the root and installs only repos with no kit. `/sync-context` refreshes **one** repo. `/sync-context-all` refreshes every child that already has kit. None overwrite `AGENTS.md`.
- **`/analyze-ticket` skips Jira when the paste is enough.** A message that already has a headline and a description is the ticket. Turn 1 does not call Jira or Confluence. A key alone, or a paste missing a fact the plan needs, is when it fetches.
- **Language-agnostic checks.** `/commit` and `/quality-gate` read the repo manifest (`package.json`, Maven, Gradle, Go, Rust, Python, .NET, PHP, Ruby, or Makefile) and run that language's lint, format, and typecheck. A missing check prints an install command for that language, or the user skips. TypeScript is suggested only when the repo already has TypeScript.

## [1.2.0]

### Added

- **`tanstack-router-best-practices`** — new generated skill, suggested when `@tanstack/react-router` is detected. Covers typed route/search params, loader-based data fetching, and navigation patterns.
- **`tanstack-integration-best-practices`** — new generated skill, suggested when both `@tanstack/react-router` and `@tanstack/react-query` are detected. Covers loader/query cache coordination, prefetching, and SSR hydration.
- Five skills ship today: `verify-ui`, `tanstack-query-best-practices`, `tanstack-router-best-practices`, `tanstack-integration-best-practices`, `i18n-extraction`.

## [1.1.0]

### Added

- **Self-validation:** `context-kit/scaffold/lib/validate-kit.mjs` (`npm run validate` in `context-kit/scaffold/`) — checks that every template pack renders with no unresolved `{{VAR}}` placeholders, that JSON templates parse, and that `.cursor/commands`, `.claude/commands`, and `.github/prompts` stay in sync per pack.
- **`/analyze-repo`** — no Jira. Understand a repo (stack, find a tab/component, deps, compare another **open** folder). Path-only asks intent first (`A/B/C`). Ticket keys still go to `/analyze-ticket`.
- **Scaffold apply:** if an old skill *file* blocks a new skill *folder* (Windows `EEXIST` on mkdir), skip that file with a reason instead of crashing the whole run. `--force --confirm-overwrite` renames the file to `*.legacy` then writes `SKILL.md`.
- **`/verify-ui`** — live UI verification loop: detects the repo's dev server / Storybook / served UI, checks the change actually renders, bounded to 3 fix cycles. N/A override for backend (`java-junit`) repos.
- **`/commit`** — drafts and creates a Conventional Commit, with ticket-key detection from the branch name and git-hook timeout handling.
- **`docs/context-authoring-standards.md`** — size limits and progressive-disclosure rules for `AGENTS.md` and kit docs, so generated context stays thin as a repo grows.
- **`docs/mcp-tools.md`** — optional MCP (Model Context Protocol) tool integration for `/push-code`, `/create-pr`, and `/verify-ui`, with a manual-CLI fallback when no MCP server is configured.
- **`docs/best-practices-catalog.template.md`** — convention for severity-tiered (CRITICAL/HIGH/MEDIUM/LOW), rule-ID-prefixed best-practice catalogs for a specific library or pattern (e.g. a data-fetching or routing layer).
- **`CONTRIBUTING.md`** — versioning policy and process for adding or changing template packs.
- **Real skill generation (`context-kit/scaffold/skills/`).** The scaffold now writes actual skill files
  directly into the target repo — `.claude/skills/<name>/SKILL.md`, `.cursor/rules/<name>.mdc`,
  `.github/instructions/<name>.instructions.md` — for whichever ids the detected profile suggests, the
  same way it already writes commands and docs. Three skills ship today: `verify-ui`,
  `tanstack-query-best-practices`, `i18n-extraction`. Previously `AGENTS.md` only printed an
  `npx skills add <external-registry-url>` pointer; no skill content was ever generated by this kit itself.
  `validate-kit.mjs` now also checks that every generated skill has all three tool files.

### Fixed

- **`generate-e2e-tests` now ships for every stack.** `spa-vitest-cypress` and `spa-vitest-selenium` previously had no `.cursor/commands`, `.claude/commands`, or `.github/prompts` override and inherited nothing from `shared` (which also had none) — a Cypress/Selenium repo's `AGENTS.md` advertised `/generate-e2e-tests` but the command file did not exist. The command is now defined once in `shared` (parameterized by the detected `{{E2E_TEST_RUNNER}}` / `{{E2E_TEST_CMD}}`), inherited by every pack, and overridden only where the behavior genuinely differs (`dc-vitest`, `java-junit`, `static-make-docker` → N/A).
- **Orphaned Copilot prompt overrides.** `java-junit` and `static-make-docker` shipped `.github/prompts/unit-test-generator.prompt.md`, `integration-test-generator.prompt.md`, and `e2e-test-generator.prompt.md` — filenames that did not match the current `generate-unit-tests.prompt.md` / `generate-integration-tests.prompt.md` / `generate-e2e-tests.prompt.md` naming used everywhere else. Because the names didn't match, these pack-specific (correct, JVM/static-aware) prompts never actually overrode the generic `shared` ones for Copilot users — both files were written side by side. Renamed to match; `dc-vitest` and `spa-vitest-playwright` renamed for the same consistency reason.

### Changed

- `docs/command-rules.md` — added benchmark minimums and next-step chain entries for `/commit` and `/verify-ui`.
- `checklist-new-repo.md` — file list updated to match the current 19+ command set (was referencing renamed/retired filenames), and the Skills section now checks for generated skill files instead of an external install step.
- `detect-profile.mjs` — dropped the org-specific `icims-i18n-translations` / `[CONFIRM — your-org i18n skill if any]` branch; any repo with an i18n dependency now suggests the generic `i18n-extraction` skill.
- Scaffold tool version bumped to `1.1.0`.

## [1.0.0]

Initial scaffold: stack detection, `shared` + 6 template packs (`dc-vitest`, `spa-vitest-playwright`,
`spa-vitest-cypress`, `spa-vitest-selenium`, `java-junit`, `static-make-docker`), 19 mirrored slash
commands, testing/quality-gate docs, SDR template, and an optional org-example layer.
