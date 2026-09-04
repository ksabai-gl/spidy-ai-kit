# Universal repo scaffold — design

- **Date:** 2026-09-04
- **Status:** Approved design, pending implementation plan
- **Component:** `context-kit/scaffold/`

## Problem

`scaffold-ai-context.mjs` generates AI context files (`AGENTS.md`, Cursor/Claude/Copilot
command files, testing docs) from a detected repo profile. It currently supports exactly
three build systems — Node (`package.json`), Maven (`pom.xml`), and Gradle
(`build.gradle` / `settings.gradle` / `gradlew`) — and **exits with an error** for anything
else:

```js
// lib/detect-profile.mjs
if (!build.primary) {
  throw new Error(`No supported build manifest at ${root}. Looked for package.json (Node), ...`);
}
```

Consequences:

1. A Python, Go, .NET, Ruby, or PHP repo gets no context at all, so it is invisible to
   `/analyze-ticket`, `/cross-repo-ticket`, and `/generate-code`. A cross-repo ticket that
   touches such a repo cannot be planned end to end.
2. Adding an ecosystem means a third hand-written branch in `detect-profile.mjs`, which is
   already 719 lines with two branches (`detectNodeProfile`, `buildJvmProfileObject`).
3. `generate.mjs` hardcodes stack literals (`yarn`, `mvn`, React/Java labels) and branches on
   `isJvmProfile`, so even a correctly detected new ecosystem would render wrong commands.

## Goal

Any repo, in any language, with or without a recognised manifest, produces usable AI context.
The script must never exit empty-handed. Detection accuracy is best-effort, but claims must be
honest: a guessed command must never render as though it were read from a manifest.

## Non-goals

- Cross-repo topology (which repo merges first, which API contract binds SPA to BFF to
  service). Merge order is derived at runtime by `/cross-repo-ticket` from the ticket. A
  `repo-registry.json` is explicitly deferred to a separate spec.
- Polyglot repos as first-class multi-component profiles. Current behaviour is kept: one
  primary stack wins, the others are recorded in `stacksPresent` with a `confirm` note.
- Adding a runtime dependency. The kit stays dependency-free (`node:fs`, `node:path`,
  `node:child_process` only).
- A component-role table. "SPA / BFF / Microservice" is one org's three-tier topology and
  "Jest / JUnit / MSW / Nock / Testcontainers" are stack-specific tools. Encoding either in the
  generator would recreate the `isJvmProfile` problem in the testing layer: a fourth topology,
  or a Go service, and the generator needs editing again. Section 6 encodes layers and
  boundaries instead, which are stack-independent.

## Current mechanism (baseline)

Five stages in `scaffold-ai-context.mjs`. Only stage 1–2 are stack-specific.

1. **Detect** — `detectProfile(repo)` returns the *profile* object: identity, repo type,
   language, manifest file, test runners, commands, quality-gate facts, git remote and default
   branch, source folders, modules.
2. **Enrich** — `enrichProfileWithPack` resolves a template pack id, computes `prBase`, and
   accumulates `confirm[]` for anything unproven.
3. **Plan** — `planGeneration` merges `template-packs/shared` with `template-packs/<packId>`
   (pack wins on a colliding path; `pack-exclude.txt` lets a pack delete a shared file) and
   computes `{{VARS}}` from the profile.
4. **Render + write** — `applyGeneration` substitutes vars and writes. Existing files are
   skipped unless `--force --confirm-overwrite`. `AGENTS.md`, `CLAUDE.md`, and
   `.github/copilot-instructions.md` are protected even then, unless `--overwrite-agents`.
5. **Record** — writes `.scaffold-ai-context/profile.json` and `report.md`.

Templates are inert text. `/analyze-ticket`, `/cross-repo-ticket`, `/generate-code`, and the
Jira commands read the *rendered* files, never the script. Therefore universality is a profile
problem, not a template problem: if the profile is populated correctly, every downstream
command works regardless of language.

## Architecture

A detector registry (code plugin per ecosystem) framed by a declarative table (JSON entry per
easy ecosystem), plus a generic detector that always matches.

### 1. The contract: profile schema and detector interface

The profile becomes an explicit documented contract, a superset of today's shape, with two
changes.

**Commands are provenance-tagged.** Today JVM profiles fill `profile.commands` with bare
strings while Node profiles leave it empty and expose `profile.scripts` instead, forcing
`generate.mjs` to reconstruct `yarn test`. Every ecosystem now fills one table:

```js
commands: {
  unit:        { cmd: './mvnw test',              source: 'manifest' },
  integration: { cmd: './gradlew integrationTest', source: 'unverified' },
  build:       { cmd: 'make build',                source: 'ci' },
  lint:        null,   // proven absent
  format:      undefined, // unknown / not evaluated
}
```

`source` is one of:

| source | Meaning | Renders as |
| --- | --- | --- |
| `manifest` | Read from the repo's build manifest | the command, as fact |
| `ci` | Extracted from a CI or task file | the command, marked "reported by CI — `[CONFIRM]`" |
| `convention` | Inferred from ecosystem convention | the command, marked `[CONFIRM]` |
| `unverified` | Guessed; task or script name not proven | `[CONFIRM]`, no command |

`null` means **proven absent** and renders as **N/A** with evidence. `undefined` means
unknown. These are distinct and must render differently.

**A detector is a module with a fixed shape.**

```js
export default {
  id: 'maven',
  priority: 80,          // higher wins when several match
  matches(root),         // cheap marker-file check → boolean
  detect(root, common),  // → the profile fields this detector owns
  templatePack: 'java-junit',
};
```

`detectProfile` collects every detector whose `matches()` is true, sorts by priority, uses the
highest as primary, and records the rest in `stacksPresent` plus a `confirm` note. `generic`
has priority `0` and `matches()` always returns `true`, so no error path remains.

Full profile shape (core keys, all ecosystems). Existing key names and nesting are preserved
exactly so current templates keep rendering; **new** keys are marked.

```
repoPath, repoName, repoType, referenceRepo, language, manifestFile, packageManager
buildSystem, buildSystemsPresent[]
languageLabel                                                      (new; moved out of generate.mjs)
ecosystem                                                          (new; the winning detector id)
stack: { ... }                       ecosystem-specific, e.g. { react, java, springBoot }
testing: { unit, integration, e2e, unitRunners[], integrationTools[], e2eTools[] }
testLayers[]                         (new; isolated | boundary | system — see section 6)
commands: { unit, integration, e2e, build, lint, format, coverage, install }
                                                                   (shape change: tagged objects)
scripts[]                            Node package.json script names; [] elsewhere
srcTopLevel[], modules[], folders{}
qualityGate: { lintTool, formatScript, hasSonar, auditCmd }        (auditCmd new)
git: { remote, bitbucketProject, bitbucketRepo, defaultBranch }
existingContext: { agentsMd, cursorCommands, copilotInstructions, testingDocs }
prBase, templatePack, suggestedSkills[], confirm[], generatedAt
readiness: { analyze, crossRepo, generateCode, qualityGate, blockedOn[] }   (new)
evidence: { ... }                                                  (new)
extra: { ... }                                                     (new)
```

Notes on the three additions that could be read two ways:

- `buildSystem` keeps its current values (`node` / `maven` / `gradle`) for backward
  compatibility. `ecosystem` is the finer-grained winning detector id (`python-poetry`,
  `go-generic`), and for the three existing detectors the two are equal.
- `commands` is the one **shape** change: entries become `{ cmd, source }` objects, `null`, or
  absent, per the table above. This is the only breaking change to the profile, and step 3 of
  the migration is where it lands.
- `evidence` is the in-profile record of what was read (files, matched markers, CI lines);
  `.scaffold-ai-context/evidence.md` is its human-readable rendering, written only by the
  generic detector.
- `extra` is a free-form map a detector fills with ecosystem-specific facts so
  `formatProfileYaml` never needs editing for a new stack.

### 2. Registry and declarative table

`lib/detectors/` with one file per code detector plus an `index.mjs` exporting the registry.

| Detector | Priority | Origin |
| --- | --- | --- |
| `maven.mjs` | 80 | existing `parseMavenReactor` / `buildJvmProfileObject`, extracted as-is |
| `gradle.mjs` | 78 | existing `parseGradle`, extracted as-is |
| `node.mjs` | 50 | existing `detectNodeProfile`, extracted as-is |
| `declarative.mjs` | per-entry (default 40) | expands each table entry into a virtual detector |
| `generic.mjs` | 0 | new; always matches |

The priorities reproduce today's precedence exactly: a Java repo that also ships a small npm
helper still profiles as JVM. The extraction is therefore a pure move, verifiable against
golden snapshots.

`declarative.mjs` reads `ecosystems/*.json` and turns each file into a detector. JSON, not
YAML, so the kit stays dependency-free and there is no parser to own; prose lives in a `note`
field. Entry format:

```json
{
  "id": "python-poetry",
  "note": "Poetry-managed Python project",
  "priority": 45,
  "language": "python",
  "languageLabel": "Python",
  "repoType": "python-service",
  "templatePack": "generic-service",
  "markers": { "all": ["pyproject.toml"], "any": ["poetry.lock", "poetry.toml"] },
  "manifestFile": "pyproject.toml",
  "name": { "file": "pyproject.toml", "pattern": "name\\s*=\\s*[\"']([^\"']+)" },
  "dependencySignatures": {
    "file": "pyproject.toml",
    "unit": { "pytest": ["pytest"] },
    "integration": { "testcontainers": ["testcontainers"] }
  },
  "commands": {
    "unit": "poetry run pytest",
    "lint": { "cmd": "poetry run ruff check .", "requires": "ruff" },
    "build": "poetry build"
  }
}
```

Two mechanisms let a table cover most ecosystems without code:

- **`requires`** — emit the command only if that dependency is present in the manifest,
  otherwise `null` (proven absent). This is how a table produces an honest N/A instead of a
  wrong guess.
- **Candidate lists** — `[{ "whenFileExists": "gradlew", "cmd": "./gradlew test" }, { "cmd": "gradle test" }]`
  is the generic form of the wrapper preference the JVM detector currently hardcodes.

Anything a table cannot express (Maven reactor traversal, Gradle multi-script scanning) stays a
code detector. That boundary is deliberate.

**Pack resolution** replaces the if/else chain in `resolveTemplatePack`. Each detector or table
entry names its pack; each pack carries a `pack.json` with an `extends` field so a thin pack can
inherit from `shared` plus a base. A named pack missing on disk falls back to the `generic`
pack rather than crashing.

### 3. The generic detector

Runs only when nothing else matched. Gathers four kinds of evidence.

**Language census.** List tracked files via `git ls-files`, falling back to an `fs` walk using
the existing skip list (`node_modules`, `target`, `build`, `dist`, `out`, `bin`, `coverage`,
`.git`). Count source extensions and map the dominant one to a language. A repo with 412 `.go`
files profiles as Go with no manifest at all. Provenance `convention`.

**Build-file discovery, without parsing.** Look for a wide set of known manifests — `go.mod`,
`Cargo.toml`, `*.csproj`, `*.sln`, `pyproject.toml`, `requirements.txt`, `Gemfile`,
`composer.json`, `mix.exs`, `pubspec.yaml`, `build.sbt`, `CMakeLists.txt`, `Makefile` — and
record whichever is found as `manifestFile` plus a `confirm` note. Generic does not parse them;
anything worth parsing properly earns a table entry instead.

**CI and task mining.** `Jenkinsfile`, `bitbucket-pipelines.yml`, `.github/workflows/*.yml`,
`azure-pipelines.yml`, and `Makefile` targets state the real commands regardless of language.
Extract candidate command lines, classify by keyword into `unit`, `integration`, `build`,
`lint`, `coverage`, and tag `source: 'ci'`. For an unknown stack this is usually the difference
between a useful `AGENTS.md` and an empty one.

**Honest gaps.** Everything unresolved goes into `confirm[]`. The generic path additionally
writes `.scaffold-ai-context/evidence.md` — language census, build files found, CI files read,
candidate commands with the source line each came from — plus a short completion prompt so an
agent in Cursor can finish `AGENTS.md` from that evidence instead of rescanning the repo.

Nothing from this detector is presented as fact. Combined with the approval gates in
`docs/command-rules.md`, a guessed command cannot be silently executed.

### 4. De-hardcoding the render layer

Acceptance criterion: **`generate.mjs` contains zero `isJvmProfile` branches when done.**

- `nodeTestCommands` and `jvmTestCommands` are deleted. `buildTemplateVars` reads
  `profile.commands.<step>.cmd` uniformly. The `yarn` / `mvn` literals leave the render layer
  entirely — only a detector, which knows its ecosystem, may write a command string.
- `buildNodeQualityGateChecklist` and `buildJvmQualityGateChecklist` collapse into one builder
  that walks an ordered step list (lint, format, unit, integration, e2e, build, dependency
  advisories, Sonar) and renders each from `profile.commands[step]` plus its provenance:
  present → checkbox, `null` → **N/A** with evidence, `unverified` → `[CONFIRM]`. The
  ecosystem-specific prose currently inlined (OWASP plugin caveat, npm/yarn/pnpm audit
  variants) moves into `profile.qualityGate.auditCmd`, supplied by the detector or table entry.
- `languageLabel` moves into the profile, so `generate.mjs` stops knowing that React and Java
  exist.
- `formatProfileYaml` prints a fixed set of core keys plus the `extra` map, so a Go or .NET
  profile surfaces its own facts without editing the printer.
- Existing var names are unchanged, so the five current packs render identically. Node-only
  vars (`ROUTER_NOTE`, `TEST_IMPORT`, `I18N_NAMESPACE`) get safe defaults so any pack survives
  any profile.
- `applyGeneration` asserts that no rendered file still contains `{{`. A leftover template
  variable fails the run instead of writing a template artifact into a repo.

### 5. Downstream command readiness

Each command needs a different subset of the profile, so `readiness` is computed from the
fields (never asserted by hand) and printed in the report and the rendered `AGENTS.md`.

| Command | Needs | Degrades to |
| --- | --- | --- |
| `/analyze-ticket` | repo identity, structure map, git remote | nothing — always works |
| `/cross-repo-ticket` | above plus `prBase` and a merge target | analysis-only, no plan |
| `/generate-code` | conventions, structure, `manifest`-sourced test command | refuses; requires `[CONFIRM]` first |
| `/quality-gate` | provenance-tagged command table | reports N/A per missing step |

Rules:

- `readiness.analyze` is always `true`.
- `readiness.crossRepo` requires `repoName`, `git.bitbucketRepo !== '[CONFIRM]'`, and `prBase`.
- `readiness.generateCode` requires `commands.unit.source === 'manifest'` and
  `repoType !== 'unknown'`.
- `readiness.qualityGate` requires at least one non-null command.
- `blockedOn[]` names the missing fields.

The resulting behaviour is the intended failure mode: a generic-detected Go service appears in
a cross-repo plan with evidence and a proposed change, but refuses code generation until a
human confirms its test command. Today that repo throws an error and is invisible to the
workflow, which is strictly worse.

### 6. Test strategy as layers and policy

The org test strategy generalises along two axes that exist in every ecosystem, and one that
does not. What generalises: a **layer** (how isolated the test is) and a **boundary** (what is
real versus faked at that layer). What does not: the role names and the tool names. So the
detector — which already knows its ecosystem — supplies the boundary and the tool, while the
generator only renders layers, and the invariants live in one policy file.

**Three fixed layer ids.** `isolated`, `boundary`, `system`. Nothing else, ever. Each detector
emits a `testLayers[]` entry per layer that repo actually has:

```js
testLayers: [
  {
    id: 'isolated',
    label: 'Unit',                    // the repo's own vocabulary
    tool: 'junit5',                   // detected; null = proven absent, 'unverified' = guessed
    real:  ['the class under test'],
    faked: ['all collaborators'],
    commandKey: 'unit',               // which profile.commands entry runs it
  },
  {
    id: 'boundary',
    label: 'Integration',
    tool: 'testcontainers',
    real:  ['repository ↔ real database engine'],
    faked: ['downstream services'],
    commandKey: 'integration',
  },
]
```

`real[]` and `faked[]` are the actual content of the strategy. "BFF is mocked," "use a real
database engine, do not mock the repository," and "no real backend calls" are all the same
statement in different vocabularies, and this is the stack-independent form of it. A layer whose
`tool` cannot be proven renders `[CONFIRM]` rather than inventing Testcontainers or MSW.

**Invariants in one file.** `context-kit/policy.json`, optionally overridden per repo by
`.scaffold-ai-context/policy.json`:

```json
{
  "coverageFloor": 80,
  "passRate": 100,
  "layers": {
    "isolated": { "required": true,  "coverageFloor": 80 },
    "boundary": { "required": true,  "passRate": 100 },
    "system":   { "required": false }
  },
  "rules": [
    "Do not exercise a dependency beyond this component's boundary.",
    "Do not duplicate tests owned by a neighbouring component.",
    "Do not replace the boundary dependency with a mock in boundary tests."
  ]
}
```

This is the point of the change: raising the floor from 80% to 85% becomes one edit, instead of
touching every generated file in every adopted repo.

**Rendering.** `TESTING_LAYERS_TABLE` is generated from `testLayers[]` rather than from the
`isJvm` branch it uses today, and gains `real` / `faked` columns. New vars `COVERAGE_FLOOR`,
`PASS_RATE`, and `TEST_RULES` come from the policy file. `/quality-gate` can then assert the
floor and pass rate instead of only listing commands.

A consequence worth noting: the `generate-*-tests` command files become layer-driven rather than
stack-driven, so a pack only needs an override where its guidance genuinely differs. Existing
pack overrides keep working — the shared templates just stop assuming a Node topology.

**Correction to the source strategy.** Its BFF row lists "JUnit / Jest" as the framework, but
JUnit does not run on Node.js, and the repos in question use Vitest and MSW rather than Jest and
Nock. The scaffold renders the **detected** tool, never the standard's nominated tool, so the
generated instructions match the repo. Where they disagree, the detected value wins and a
`confirm[]` note records the divergence.

## Testing

- **Golden snapshots first.** `--json` profiles and rendered `AGENTS.md` for `question-service`
  (Maven multi-module), `irecruiter` (Gradle, no root script), `job-dc`, `recruiterapp-bff`,
  `application-spa`, `prime-activation-spa`, committed as fixtures. Every later step asserts
  byte-identical output except where a diff is intentional and reviewed.
- **Fixture repos** under `test/fixtures/`: Maven multi-module reactor; Gradle build with no
  root script; Node SPA; `pyproject.toml` repo for the declarative layer; a repo with only a
  `Makefile` and `.go` files for the generic detector; an empty directory. Each asserts its
  expected profile fields and that no rendered file contains `{{`.
- **Runner:** `node --test`, built in, so the kit stays dependency-free.

## Migration order

Six independently shippable steps. Steps 1–3 are refactor with a net; 4–6 add the capability.
Stopping after step 3 loses nothing.

1. Golden snapshots and the `node --test` harness. No production code touched.
2. Extract `maven` / `gradle` / `node` into `lib/detectors/` behind the registry. Pure move;
   golden output must be identical.
3. Introduce the provenance-tagged command table; detectors fill it, `generate.mjs` loses its
   `isJvm` branches. Golden diffs expected here and reviewed line by line.
4. Add `declarative.mjs` and the first table entry, verified against a real repo, not only a
   fixture.
5. Add `generic.mjs` with the language census, CI mining, and `evidence.md`. The never-fail
   guarantee lands here.
6. Add `readiness` to the profile, the report, and the rendered `AGENTS.md`.
7. Add `testLayers[]` and `policy.json`; render the layer table and thresholds from them, and
   drop the last `isJvm` branch out of the layer table.

## Risks

| Risk | Mitigation |
| --- | --- |
| Extraction silently changes Maven/Gradle/Node output | Golden snapshots committed before any refactor (step 1) |
| CI-mined commands are wrong and get executed | `source: 'ci'` renders as `[CONFIRM]`; approval gates in `docs/command-rules.md` still apply |
| Generic detector over-claims a language | Census reports the dominant extension with counts as evidence; `repoType` stays `unknown` |
| Declarative table grows into a bad programming language | Anything needing traversal or conditionals stays a code detector; the table has exactly two mechanisms (`requires`, candidate lists) |
| Template packs multiply per ecosystem | `pack.json` `extends`, plus fallback to the `generic` pack when a named pack is absent |
| Test strategy drifts back into role names | Only three layer ids exist (`isolated`, `boundary`, `system`); roles are labels supplied by the detector, never branch conditions |
| Generated test guidance names a tool the repo does not have | The layer renders the detected tool only; unproven tools render `[CONFIRM]`, and detected-vs-standard divergence is recorded in `confirm[]` |
