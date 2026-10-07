# Best-practices catalog template

Use this shape when documenting a library- or pattern-specific set of best practices (e.g. a data-fetching
library, a routing library, a state-management convention) that is too detailed for root `AGENTS.md` but
needs to be **addressable** in a code review — "this violates rule `cache-3`" is more useful than a vague
"doesn't follow best practices" comment.

Save the file under `docs/best-practices/<topic>.md` and link it from `AGENTS.md` or the relevant
`src/**/AGENTS.md`.

## Structure

```markdown
# <Topic> best practices — {{REPO_NAME}}

Rules for <topic> in this repo. Referenced by `/code-review` and `/generate-code`.

## Quick reference (rule-ID prefixes)

| Prefix | Area |
|---|---|
| `<prefix>-` | <area> |

## CRITICAL

- **`<prefix>-1`** — <rule>. <why it matters / what breaks if violated>.
- **`<prefix>-2`** — <rule>.

## HIGH

- **`<prefix>-3`** — <rule>.

## MEDIUM

- **`<prefix>-4`** — <rule>.

## LOW

- **`<prefix>-5`** — <rule>.
```

## Severity tiers

| Tier | Meaning | `/code-review` handling |
|---|---|---|
| **CRITICAL** | Causes incorrect behavior, data loss, or a security issue if violated | Violation → **request changes** |
| **HIGH** | Causes bugs or maintenance cost under normal use | Violation → flag as **major** finding |
| **MEDIUM** | Style/consistency; correct but not idiomatic for this repo | Violation → flag as **minor** finding |
| **LOW** | Nice-to-have; optimization or polish | Note only, does not block |

## Rules for writing rules

- **One rule, one testable statement.** "Use stable query keys" is not a rule; "query keys must be an array
  starting with the resource name, e.g. `['candidates', id]`" is.
- **Cite evidence, not opinion.** Base each rule on how this repo (or its reference repo) already does it —
  do not import a rule from a blog post that contradicts existing code.
- **Stable IDs.** Once a rule ID (`<prefix>-N`) ships, do not renumber it — code review comments and past
  PRs may reference it. Add new rules at the end of their tier.
- **Keep the catalog itself under the size limit** in
  [context-authoring-standards.md](context-authoring-standards.md) — split into multiple topic files rather
  than one large catalog.
