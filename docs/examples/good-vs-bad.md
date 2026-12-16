# Good vs bad — real examples

Concrete before/after cases from real tickets. Agents should read this **before** proposing changes. Every case cites: the ticket, what a good change looked like, what a bad change looked like, and the rule that catches it.

---

## Case 1 — Feature-flagged tab (ATS-132914, person-spa)

**Ticket:** Add an Activity Stream tab. Visible only when a feature flag is on.

### Good (matches repo convention)

| File                                               | Change                                                                           |
| -------------------------------------------------- | -------------------------------------------------------------------------------- |
| `src/components/TabPanel.tsx`                      | Register lazy `ActivityStreamPanel` + one `case 'activity-stream'` in the switch |
| `src/components/tabPanels/ActivityStreamPanel.tsx` | New placeholder component using `PanelContent`                                   |

**Why it's right:** In this repo, `data.tabs` comes from the BFF and is already filtered by feature flag server-side. `selectTabs` only translates labels; it doesn't gate visibility. Client trusts the BFF.

### Bad (over-scoped, 7 files)

| File added                                                                           | Why it was wrong                                             |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `src/util/selectors.ts` — `selectActivityStreamEnabled` + `selectTabs(config)` param | **Duplicates BFF concern.** No existing tab is client-gated. |
| `src/util/selectors.test.ts` — 7 new tests                                           | Testing the duplicated concern above.                        |
| `src/routes/.../tab/$tabId.tsx` — pass `config` to `selectTabs`                      | Unnecessary — BFF already filters.                           |
| `src/routes/.../tab/-$tabId.test.tsx` — FF on/off route tests                        | Testing the duplicated concern.                              |

### Rule that catches it

> **generate-code → Anti-hallucination:** Before proposing a new selector/utility, grep for one existing case of the concern. If the repo delegates it (BFF, backend, host app), do **not** add a client-side duplicate.

**Grep before writing:**

```powershell
Select-String -Path src\util\selectors.ts -Pattern "featureFlags\?\.\[" -List
# → only selectUniversalNotesEnabled exists, and it is NOT used to filter tabs.
# → conclusion: repo does not gate tab visibility client-side.
```

---

## Case 2 — "Fix null-check in payload handler"

**Ticket:** Bug — profile crashes when `person.name.first` is missing.

### Good (one file)

| File               | Change                                               |
| ------------------ | ---------------------------------------------------- |
| `src/util/name.ts` | Change `data.name.first` → `data?.name?.first ?? ''` |

### Bad (drive-by refactor)

| File added                  | Why it was wrong                                   |
| --------------------------- | -------------------------------------------------- |
| `src/util/name.ts`          | Renamed function, added JSDoc, extracted constants |
| `src/util/name.test.ts`     | Rewrote existing tests to match new signature      |
| `src/components/Header.tsx` | "While I'm here" — swapped to new function name    |

### Rule that catches it

> **generate-code → Hard rule 4:** No drive-by edits. No refactors, no "while I'm here" fixes, no new helpers unless the plan named them.

---

## Case 3 — Question style

### Good

> **Question:** Feature flag key — use `tasuite-recruit-activity-stream-enable` (matches existing `tasuite-recruit-universal-notes-enable`)? `yes / no + your value`

### Bad

> Please clarify: (1) what is the feature flag key, (2) where should the tab appear, (3) should we add analytics, (4) is this a new component or reuse existing, (5) do you want tests, (6) which environments?

### Rule that catches it

> **command-rules → Output style:** One question at a time. Format: `yes / no`, `A / B`, or a value. Never batch.

---

## Case 4 — Post-apply summary

### Good

**Applied**

| File                                               | Change | What it does now                                               |
| -------------------------------------------------- | ------ | -------------------------------------------------------------- |
| `src/components/TabPanel.tsx`                      | edit   | Renders `ActivityStreamPanel` when tab id is `activity-stream` |
| `src/components/tabPanels/ActivityStreamPanel.tsx` | new    | Placeholder panel, follows `NotesTabPanel` pattern             |

**Verification**

| Check                                | Result     |
| ------------------------------------ | ---------- |
| Lint (changed files)                 | ✅         |
| Build / typecheck                    | ✅         |
| Existing tests hitting changed files | ✅ 12 pass |

**Next**

- Recommended: `/generate-ui-tests` for the screen above — or `skip`.

### Bad

> I've implemented the Activity Stream tab. The component uses MUI and follows React best practices. Note that you may also want to add analytics tracking, consider accessibility improvements, and think about how this interacts with the existing notes feature. Let me know if you want me to continue with any of these enhancements or add more tests for edge cases…

### Rule that catches it

> **test command → Turn 3:** Print `Applied` + `Verification` + `Next` tables only. Nothing else.

---

## Quick wrong / right checklist (from command-rules)

Moved here so `<ai-kit>/docs/command-rules.md` stays short. Agents: skim when unsure; do not re-open the long catalog mid-command unless needed.

| Wrong                                                     | Right                                      |
| --------------------------------------------------------- | ------------------------------------------ |
| Long essays / recap of command-rules                      | Tables and bullets only                    |
| Invent Playwright because “every app needs e2e”           | Cite `package.json`; stop if no runner     |
| `/check` fail → edit or `/verify-code` same turn          | Stop; fix after yes, or explicit waive     |
| Treat “yes” or `/verify-code` as a waive                  | Waive only if they say so explicitly       |
| Invent Prettier / sonar-scanner / Veracode                | Only tools in `package.json`               |
| Lint/test/build inside `/verify-code`                     | That belongs to `/check`                   |
| N/A or `/generate-ui-tests` before opening the manifest   | Search first; cite evidence                |
| Rewrite production so a new test passes                   | Keep the failing test; report it           |
| Test code written before the `/qa` scope is approved      | Scope and cases first; write after yes     |
| Next command after failed gate / Ready: No / preview stop | Say what you need                          |
| Three “you could also run…” commands                      | One `Next: /<command>` when finished       |
| Invent a PRD when search found nothing                    | Ask; stop                                  |
| Crawl a wiki space with no ticket link                    | Linked page only, or ask                   |
| Plan/code while a must-ask is unanswered                  | Ask with suggested answer; stop            |
| Ready: No without searching repo / comments / linked page | Search first                               |
| Blocking question with no suggested answer                | Offer A/B + your pick                      |
| Internal labels (`P0`, `[ASSUMED]`) in the user question  | Plain English                              |
| Extra files / duplicate helpers                           | Extend the existing path                   |
| `/update-context` without asking                          | Ask permission first                       |
| Apply a PR-suggested patch unchecked                      | Classify vs this repo first                |
| Commit / push / PR in the Preview turn                    | Preview → stop → yes                       |
| `/ship` merges base or the PR                             | Open PR only                               |
| Installer `--force` over files you did not install        | Skip and report; `--force` only when asked |
| `/ship` on `<base>` or with unasked kit/md/reports        | Feature branch only; refuse the extras     |

---

## How to add a new case

Keep each case ≤ 30 lines. Include:

1. **Ticket** — one line.
2. **Good** — table of files + one-line why.
3. **Bad** — table of files + one-line why each was wrong.
4. **Rule** — link to the exact rule in `command-rules.md` or the command file.

If a case does not add a new rule, don't add it. This file is a curated set, not a diary.
