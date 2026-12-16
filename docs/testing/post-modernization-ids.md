# Post-modernization test ID heal

Use this instead of ad-hoc agent passes over the frontend repo. The kit runs **scripts only** (no tokens).

## What it does

1. **Scan** configured FE folders for static `id="â€¦"` attributes and generic `numberAutomationId('â€¦','â€¦','â€¦')` prefixes.
2. **Validate** the matching `elements/postmodernization/<module>.ts` registry (empty keys, ids not found on FE).
3. **`--apply`** â€” copy ids from your key-map script (`const map = { registryKey: 'fe-id', â€¦ }`) into the registry file (same idea as `kc-settingMetadata/scripts/_fill-numbers-post-ids.mjs`).
4. **`--verify`** â€” run `npm run check:locators` (if present) and Playwright with `QA_POST_MODERNIZATION=true`.

## Commands

From the **test repo** (e.g. `kc-settingMetadata`):

```bash
# Preview (dashboard â€œHeal post test IDsâ€ runs this)
node <ai-kit>/scripts/run-qa-post-ids.mjs

# Write registry from key map
node <ai-kit>/scripts/run-qa-post-ids.mjs --apply

# Re-run one case after locator/registry changes
node <ai-kit>/scripts/run-qa-post-ids.mjs --apply --verify --spec tests/number-inventory/number-create.spec.ts --grep "TC-NUM-004" --project chromium-website
```

Environment:

- `AIKIT_FE_ROOT` â€” frontend repo root if not in `project.json` (generic default: `C:/webFD`).

## Config

In `~/.ai-kit/project.json` (see `templates/project.example.json`):

```json
"postIdHeal": {
  "frontendRoot": "C:/webFD",
  "profiles": [
    {
      "name": "numbers",
      "feRoots": [
        "src/website/components/pages/Numbers",
        "src/admin/components/pages/NumberMonitoring"
      ],
      "registryFile": "elements/postmodernization/numbers/numbers.ts",
      "registryExport": "numbersTestIds",
      "keyMapFile": "scripts/_fill-numbers-post-ids.mjs"
    }
  ]
}
```

If `postIdHeal` is omitted, genericâ€™s numbers profile above is used.

## Locator fixes vs registry

- **Registry / key map** â€” FE `id` strings in `elements/postmodernization/*`.
- **Locator factories** â€” how specs and page objects resolve controls (`locators/postmodernization/â€¦`). Healing a failing TC often needs **locator-only** changes when ids are correct but factories are too broad (e.g. prefix regex matching `-row` and `-label`). Keep that in the test repo; this script does not edit locators.

## Output

`.cursor/last-run/qa-post-ids.json` â€” scan counts, validation, apply stats, optional verify exit code.

## Roadmap (framework)

| Phase | Status |
| ----- | ------ |
| FE static scan + key-map apply + optional Playwright verify | **In kit** (`run-qa-post-ids.mjs`) |
| Dashboard preview button | **In kit** (Tests â†’ Heal post test IDs) |
| Live app / CDP id harvest (headed login, dump `id` from DOM) | Planned â€” add as `run-qa-post-ids.mjs --live-url` without using the model |
| Auto-suggest locator factory fixes from failure + registry | Stays in test repo / agent; not part of this script |

After changing the kit sources, run `node install.mjs` (or your usual refresh) so `~/.ai-kit` and hooks pick up the new script.
