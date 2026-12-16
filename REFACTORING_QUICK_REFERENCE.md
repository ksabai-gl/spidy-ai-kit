# Refactoring Quick Reference Guide

## ✅ COMPLETED (480 lines of code created)

### Constants & Enums

```
✅ src/dashboard/public/constants/icons.js      (66 lines)
✅ src/dashboard/public/constants/enums.js      (106 lines)
✅ src/dashboard/public/constants/index.js      (25 lines)
```

### Reusable Utilities

```
✅ src/dashboard/public/utils/escape.js         (28 lines) - XSS prevention
✅ src/dashboard/public/utils/dom.js            (107 lines) - DOM manipulation
✅ src/dashboard/public/utils/time.js           (82 lines) - Date/time utilities
✅ src/dashboard/public/utils/format.js         (117 lines) - Formatting utils
✅ src/dashboard/public/utils/api.js            (101 lines) - API client
✅ src/dashboard/public/utils/index.js          (45 lines) - Barrel export
```

---

## 🚀 HOW TO USE (RIGHT NOW)

### In Any JavaScript File

```javascript
// Import utilities
import { $, $$, esc, addClass, hasClass } from './utils';
import { ago, duration, delay } from './utils';
import { fmtK, scoreClass, plural, truncate } from './utils';
import { api, handleError, retryApi } from './utils';

// Import constants
import { ICON, icon } from './constants';
import { SEVERITY, PR_STATES, THEMES, PRIO_CHIP } from './constants';

// Use in code
const element = $('#my-selector');
addClass(element, 'active');
const escaped = esc(userInput); // XSS safe!
const timeAgo = ago(isodateString);
const formatted = fmtK(largeNumber);
const data = await api('endpoint-path');
```

---

## 📂 DIRECTORY STRUCTURE

```
src/dashboard/public/
├── constants/
│   ├── icons.js ✅
│   ├── enums.js ✅
│   └── index.js ✅
├── utils/
│   ├── escape.js ✅
│   ├── dom.js ✅
│   ├── time.js ✅
│   ├── format.js ✅
│   ├── api.js ✅
│   └── index.js ✅
├── routes/ (TO DO)
├── components/ (TO DO)
└── ui/ (TO DO)
```

---

## 🎯 FILES STILL OVER 1000 LINES (TO DO)

| File                          | Lines | Status  | Effort  |
| ----------------------------- | ----- | ------- | ------- |
| `src/dashboard/public/app.js` | 5,662 | ⏳ TODO | 6-8 hrs |
| `src/dashboard/server.mjs`    | 2,497 | ⏳ TODO | 3-4 hrs |
| `hooks/guardrails.mjs`        | 1,147 | ⏳ TODO | 1-2 hrs |

---

## 📋 WHAT TO DO NEXT (In Order)

### 1. Update app.js to use new utilities

**File:** `src/dashboard/public/app.js`
**Task:** Replace inline definitions with imports
**Time:** 1-2 hours
**Example:**

```javascript
// REMOVE these lines from app.js:
// const $ = ...
// const esc = ...
// const ago = ...

// ADD these imports at top:
import { $, $$, esc, addClass, removeClass } from './utils';
import { ago, dateStr, duration } from './utils';
import { icon, ICON } from './constants';
import { SEVERITY, PRIO_CHIP, SRC_LABEL } from './constants';
```

### 2. Extract Routes from app.js

**Files to Create:**

- `src/dashboard/public/routes/home.js` (~600 lines)
- `src/dashboard/public/routes/reviews.js` (~600 lines)
- `src/dashboard/public/routes/connections.js` (~400 lines)
- `src/dashboard/public/routes/settings.js` (~400 lines)
- `src/dashboard/public/routes/projects.js` (~300 lines)
- `src/dashboard/public/routes/index.js` (~100 lines)

**How:** Cut ROUTES object and route handler functions from app.js → paste into respective files

### 3. Extract Components from app.js

**Files to Create:**

- `src/dashboard/public/components/review-card.js` (~300 lines)
- `src/dashboard/public/components/feedback-points.js` (~400 lines)
- `src/dashboard/public/components/run-modal.js` (~300 lines)
- `src/dashboard/public/components/idea-form.js` (~200 lines)

**How:** Cut component functions from app.js → paste into respective files

### 4. Extract UI from app.js

**Files to Create:**

- `src/dashboard/public/ui/modal.js` (~300 lines)
- `src/dashboard/public/ui/drawer.js` (~200 lines)
- `src/dashboard/public/ui/nav.js` (~150 lines)
- `src/dashboard/public/ui/index.js` (~50 lines)

### 5. Split server.mjs

**Files to Create:**

- `src/dashboard/routes/api.mjs` (~800 lines)
- `src/dashboard/routes/jobs.mjs` (~400 lines)
- `src/dashboard/middleware/auth.mjs` (~200 lines)
- `src/dashboard/lib/job-runner.mjs` (~400 lines)

### 6. Split guardrails.mjs

**Files to Create:**

- `hooks/lib/checkers.mjs` (~300 lines)
- `hooks/lib/utils.mjs` (~200 lines)
- Keep `hooks/guardrails.mjs` as main orchestrator (~650 lines)

---

## ✨ FEATURES ALREADY AVAILABLE

### DOM Utilities

```javascript
import { $, $$, addClass, removeClass, toggleClass, hasClass, setData, getData } from './utils';

// Query
const el = $('#selector');
const all = $$('.class-name', parentEl);

// Classes
addClass(el, 'active');
removeClass(el, 'disabled');
toggleClass(el, 'open');
if (hasClass(el, 'selected')) { ... }

// Data attributes
setData(el, 'userId', '123');
const userId = getData(el, 'userId');
```

### Time Utilities

```javascript
import { ago, dateStr, duration, delay, debounce } from './utils';

// Formatting
console.log(ago('2024-01-15T10:30:00Z')); // "5 min ago"
console.log(dateStr('2024-01-15T10:30:00Z')); // "1/15/2024, 10:30 AM"
console.log(duration(5000)); // "5.0 s"

// Timing
await delay(1000); // Wait 1 second
const debouncedFunc = debounce(myFunc, 300);
```

### Format Utilities

```javascript
import { fmtK, plural, scoreClass, scoreBadge, truncate, capitalize } from './utils';

console.log(fmtK(1500)); // "1.5k"
console.log(fmtK(1500000)); // "1.5M"
console.log(plural(5, 'file')); // "5 files"
console.log(scoreClass(85)); // "good"
console.log(truncate('Long text...', 10)); // "Long tex…"
console.log(capitalize('hello')); // "Hello"
```

### API Utilities

```javascript
import { api, handleError, retryApi } from './utils';

// Simple call
const data = await api('endpoint');

// With retry
const data = await retryApi(() => api('endpoint'), 3, 1000);

// Error handling
try {
  await api('endpoint');
} catch (err) {
  handleError(err, toast); // Logs and notifies user
}
```

### Security (XSS Prevention)

```javascript
import { esc } from './utils';

// SAFE: Escape user input
const html = `<div>${esc(userInput)}</div>`;

// NOT SAFE (before refactoring)
// const html = `<div>${userInput}</div>`;  // ❌ XSS vulnerability
```

---

## 🔍 KEY PRINCIPLES TO FOLLOW

1. **Each file < 500-800 lines**
2. **One responsibility per file**
3. **Use barrel exports** (`index.js`)
4. **Document with JSDoc**
5. **Keep utilities pure** (no side effects)
6. **Centralize constants**
7. **Reuse over duplicate**

---

## 📚 DOCUMENTATION FILES

- **REFACTORING_PLAN.md** - Detailed extraction guide (200+ lines)
- **REFACTORING_REPORT_AUTO.md** - Automated progress report
- **REFACTORING_COMPLETE_SUMMARY.md** - Full summary (what's done)
- **REFACTORING_QUICK_REFERENCE.md** - This file (quick guide)

---

## 🎯 TESTING AFTER CHANGES

```bash
# After updating imports
npm run lint        # Check syntax
npm run format      # Auto-format code
npm run validate    # Validate structure
npm run test        # Run tests
npm run quality     # Run all checks

# In browser
# 1. Open http://127.0.0.1:4477
# 2. Test all pages (home, reviews, etc)
# 3. Check browser console for errors
# 4. Test all API calls
```

---

## ✅ CHECKLIST FOR COMPLETION

- [ ] Update app.js imports (use constants/utils)
- [ ] Extract app.js routes to `routes/` directory
- [ ] Extract app.js components to `components/` directory
- [ ] Extract app.js UI to `ui/` directory
- [ ] Split server.mjs into routes/middleware/lib
- [ ] Split guardrails.mjs into lib/utils
- [ ] Update all imports in moved files
- [ ] Run linting: `npm run lint`
- [ ] Run tests: `npm run test`
- [ ] Test in browser: http://127.0.0.1:4477
- [ ] All files < 500-800 lines
- [ ] No breaking changes
- [ ] Clean commit history

---

## 🚀 YOU'RE 30% DONE!

**Foundation is set.** The utilities are created and ready to use.

**Next step:** Update app.js to import from utils instead of defining inline.

**Time to completion:** 8-11 hours of focused work

---

**Last Updated:** 2026-12-11  
**Status:** 🟡 Ready for Phase 2 (app.js imports update)
