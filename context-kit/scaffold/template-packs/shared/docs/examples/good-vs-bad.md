# Good vs bad — real examples

Concrete before/after cases from real tickets. Agents should read this **before** proposing changes. Every case cites: the ticket, what a good change looked like, what a bad change looked like, and the rule that catches it.

---

## Case 1 — Feature-flagged tab (ATS-132914, person-spa)

**Ticket:** Add an Activity Stream tab. Visible only when a feature flag is on.

### Good (matches repo convention)

| File | Change |
|------|--------|
| `src/components/TabPanel.tsx` | Register lazy `ActivityStreamPanel` + one `case 'activity-stream'` in the switch |
| `src/components/tabPanels/ActivityStreamPanel.tsx` | New placeholder component using `PanelContent` |

**Why it's right:** In this repo, `data.tabs` comes from the BFF and is already filtered by feature flag server-side. `selectTabs` only translates labels; it doesn't gate visibility. Client trusts the BFF.

### Bad (over-scoped, 7 files)

| File added | Why it was wrong |
|------------|-------------------|
| `src/util/selectors.ts` — `selectActivityStreamEnabled` + `selectTabs(config)` param | **Duplicates BFF concern.** No existing tab is client-gated. |
| `src/util/selectors.test.ts` — 7 new tests | Testing the duplicated concern above. |
| `src/routes/.../tab/$tabId.tsx` — pass `config` to `selectTabs` | Unnecessary — BFF already filters. |
| `src/routes/.../tab/-$tabId.test.tsx` — FF on/off route tests | Testing the duplicated concern. |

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

| File | Change |
|------|--------|
| `src/util/name.ts` | Change `data.name.first` → `data?.name?.first ?? ''` |

### Bad (drive-by refactor)

| File added | Why it was wrong |
|------------|-------------------|
| `src/util/name.ts` | Renamed function, added JSDoc, extracted constants |
| `src/util/name.test.ts` | Rewrote existing tests to match new signature |
| `src/components/Header.tsx` | "While I'm here" — swapped to new function name |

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

| File | Change | What it does now |
|------|--------|------------------|
| `src/components/TabPanel.tsx` | edit | Renders `ActivityStreamPanel` when tab id is `activity-stream` |
| `src/components/tabPanels/ActivityStreamPanel.tsx` | new | Placeholder panel, follows `NotesTabPanel` pattern |

**Verification**

| Check | Result |
|-------|--------|
| Lint (changed files) | ✅ |
| Build / typecheck | ✅ |
| Existing tests hitting changed files | ✅ 12 pass |

**Next**

- Recommended: `/generate-unit-tests` for the 2 files above — or `skip`.

### Bad

> I've implemented the Activity Stream tab. The component uses MUI and follows React best practices. Note that you may also want to add analytics tracking, consider accessibility improvements, and think about how this interacts with the existing notes feature. Let me know if you want me to continue with any of these enhancements or add more tests for edge cases…

### Rule that catches it

> **generate-code → Turn 3:** Print `Applied` + `Verification` + `Next` tables only. Nothing else.

---

## How to add a new case

Keep each case ≤ 30 lines. Include:

1. **Ticket** — one line.
2. **Good** — table of files + one-line why.
3. **Bad** — table of files + one-line why each was wrong.
4. **Rule** — link to the exact rule in `command-rules.md` or the command file.

If a case does not add a new rule, don't add it. This file is a curated set, not a diary.
