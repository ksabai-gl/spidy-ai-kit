# Context authoring standards — {{REPO_NAME}}

Rules for anyone editing `AGENTS.md`, `CLAUDE.md`, or files under `docs/` in **this** repo. The goal is a
root context file an AI can load every command without burning most of the budget on it, and that a human
can still read in one sitting.

## Size limits

| File | Soft limit | When over |
|---|---|---|
| Root `AGENTS.md` | ~150 lines | Move a section to `docs/<topic>.md` and link it |
| `src/**/AGENTS.md` (scoped) | ~60 lines | Split by sub-folder, or fold into the parent if it repeats it |
| Any `docs/*.md` referenced from `AGENTS.md` | ~500 lines | Split into `docs/<topic>/<subtopic>.md` |

These are soft limits — a slightly longer file is fine if every line is load-bearing. The test is: **would
removing this line change what the AI does?** If not, cut it.

## Progressive disclosure

1. **Root `AGENTS.md` holds only what applies everywhere:** project overview, package manager, core
   commands, non-negotiable conventions, the slash-command table. Everything else — a specific test
   pattern, a library's best practices, a one-off migration note — goes in a linked `docs/` file.
2. **Link, don't repeat.** If two sections would say the same thing, keep it in one place and link to it
   from the other.
3. **New topic → new file, not a longer root file.** Adding TypeScript-specific rules, i18n rules, or a
   library's best-practice catalog ([see the template](best-practices-catalog.template.md)) is a new file
   under `docs/`, linked from `AGENTS.md` — not a new section appended to the root.
4. **`src/**/AGENTS.md` scopes down, it doesn't restate.** A folder-level `AGENTS.md` only states what is
   different or additional for that folder. If it would just repeat the root file, delete it.

## Authoring conventions

- **Scripts over inline instructions.** If a check or transform can be a script (see
  `context-kit/scaffold/lib/*.mjs` for the pattern: read input, do the work, print a result), prefer that
  over a long list of manual steps an AI has to re-derive every time.
- **Evidence over assertion.** Every non-negotiable rule should be checkable against a real file in this
  repo (a script name in `{{MANIFEST_FILE}}`, a folder that exists). Do not add a rule that cannot be
  verified.
- **No unresolved placeholders.** Before committing a change to `AGENTS.md` or a `docs/` file, make sure any
  `[CONFIRM ...]` marker has been filled in or intentionally left for the next reviewer — do not leave a
  stray double-curly-brace templating token behind.
- **Footer/legal text goes last, never first.** If this repo ever adds a license or notice block to context
  files, put it at the very end of the file. Content an AI does not need for a decision should not be the
  first thing loaded into context.

## When refactoring an existing `AGENTS.md`

1. Read the whole file; note contradictions and resolve them (ask a human which version is current before
   deleting either).
2. Remove instructions that are no-ops — vague, already-default behavior, or restating a tool's own docs.
3. Keep only cross-cutting essentials at the root: what this repo is, non-standard commands, and rules that
   apply to every ticket.
4. Move everything else into a topic file under `docs/` with a link from the root.
5. Confirm every original instruction ended up in the root, a topic file, or was explicitly agreed to be
   dropped — nothing should silently disappear.
