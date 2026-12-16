---
description: API test for one endpoint using the runner already in the repo, including the new-endpoint scaffold for generic API repos. Context script first.
---

# Generate API tests

**Rules:** `<ai-kit>/docs/command-rules.md` â†’ _Rules_ (nearest repo `AGENTS.md`, else `<ai-kit>/rules/generic-core.md` + `generic-api.md`; generic repo â†’ `<ai-kit>/rules/generic.md`).

One endpoint, using the runner already in this repo. Not a browser spec, not Postman, not a new framework.

## Script first

1. `node <ai-kit>/scripts/run-context.mjs` â†’ read the context pack (kind, rule files, `AGENTS.md`, modules, schemas, helpers, env names, prod guard). **Do not re-read files it summarised.** No API runner, env names missing, or a production URL â†’ report and **stop**.
2. Load the rule files the pack names; cite rule ids (`C-`/`A-`) in the preview.
3. `node <ai-kit>/scripts/check-rules.mjs --before`; after writing `--after` must exit 0 before you say done.

## Model only for

Designing the cases (positive, negatives per rule, smoke) Â· writing the helper call, schema and spec Â· choosing exact expected messages. Limits: â‰¤ 2 existing API tests read beyond the pack, one question at a time.

**HARD GATE:** Preview (**Will apply** / **Will ignore**) â†’ **stop** â†’ write only after **yes / apply / go**. Frontend repo or the shared regression repo â†’ **stop**.

## New endpoint scaffold (generic API repo: `src/modules/<module>/`)

When the endpoint is new, the preview lists one row per file (copy the nearest module's shape; never invent a path):

| File                                      | Content                                                                                                           | Rule               |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------ |
| `src/modules/<module>/endpoints.ts`       | legacy / modern constants; never a literal path in a spec                                                         | A-1.7              |
| `src/schemas/<module>/<name>.schema.json` | one per response shape, `additionalProperties: false` unless documented                                           | A-1.6              |
| `src/payloads/<module>/*.json`            | structure with `{{placeholders}}` only                                                                            | A-1.5              |
| `src/modules/<module>/helper.ts`          | one function per call, no assertions                                                                              | A-1.4              |
| `src/modules/<module>/routes.ts`          | modern route entry + `writeRoutes` when it changes data                                                           | A-6.1              |
| `tests/<module>/<name>.spec.ts`           | `suiteMeta`, `tcMeta({ id, endpoint, tags, smoke? })`, `assert.*` only                                            | A-2.1, A-7.1â€“A-7.2 |
| negatives                                 | no/invalid/truncated token, malformed JSON, wrong method, each validation rule data-driven with its exact message | A-3.x              |

Exactly **one smoke TC per endpoint**. Writes go in `*.writes.spec.ts` with `cleanup.register` **before** the write (A-4.x). Known product defects go in `known-defects.ts`, never in the spec (A-3.5).

## Rules

- Assert status **and** schema, then the fields the ticket names; list checks report offenders (`A-2.x`).
- A created record has a unique name and is removed afterwards. No sleeps, no `.only`, no skip that hides a failure (`C-2.1`, `C-5.1`, `C-6.3`).
- Secrets, tokens and the base URL stay in env (`C-3.1`); calls go through the framework client, never Playwright's `request` fixture (`A-5.3`).
- Do not edit production handlers to make a test pass.

## Turn 1 â€” Preview

| Section     | Content                                            |
| ----------- | -------------------------------------------------- |
| Will apply  | files Â· endpoint Â· runner Â· â‰¤ 5 asserts Â· rule ids |
| Will ignore | path Â· why                                         |
| Run command | command already in this repo                       |

**Stop.** Turn 2: write only the Will apply files, run `check-rules.mjs --after`, print the run command. Do not add a client, collection, load script or case tracker.

Next: none. Run the printed command.

