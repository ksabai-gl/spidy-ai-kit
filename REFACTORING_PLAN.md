# Large File Refactoring Plan

## 📊 Current State

| File                          | Lines | Status      | Priority |
| ----------------------------- | ----- | ----------- | -------- |
| `src/dashboard/public/app.js` | 5,662 | 🔴 Critical | 1        |
| `src/dashboard/server.mjs`    | 2,497 | 🟠 High     | 2        |
| `hooks/guardrails.mjs`        | 1,147 | 🟡 Medium   | 3        |

**Goal:** No file should exceed 1,000 lines. Target: 500-800 lines per file for maintainability.

---

## 1. `src/dashboard/public/app.js` (5,662 lines → 7-8 files)

### Current Structure Analysis

The file contains:

- 100+ utility functions
- 15+ route handlers (ROUTES)
- UI components and modals
- Event bindings
- State management
- API calls

### Proposed Split

```
src/dashboard/public/
├── app.js                 # Main entry point (500 lines)
├── utils/
│   ├── dom.js            # DOM manipulation (esc, $, $$, etc) (200 lines)
│   ├── time.js           # Time utilities (ago, duration, etc) (150 lines)
│   ├── format.js         # Formatting (scoreClass, mergeChip, etc) (200 lines)
│   └── api.js            # API client (fetch wrapper) (150 lines)
├── ui/
│   ├── modal.js          # Modal/dialog components (300 lines)
│   ├── toast.js          # Notifications (100 lines)
│   ├── drawer.js         # Drawer/sidebar (200 lines)
│   └── nav.js            # Navigation (150 lines)
├── routes/
│   ├── home.js           # Home dashboard (600 lines)
│   ├── reviews.js        # Review management (600 lines)
│   ├── connections.js    # OAuth/integrations (400 lines)
│   ├── settings.js       # Settings (400 lines)
│   ├── projects.js       # Project config (300 lines)
│   └── index.js          # Route registry (100 lines)
├── components/
│   ├── review-card.js    # Review display component (300 lines)
│   ├── feedback-points.js # Feedback UI (400 lines)
│   ├── run-modal.js      # Run/command modals (300 lines)
│   └── idea-form.js      # Rule idea form (200 lines)
└── state/
    └── store.js          # Shared state/cache (200 lines)
```

### Implementation Steps

1. **Phase 1: Extract Utilities**

   ```bash
   # Create: utils/dom.js (200 lines)
   - esc(), $, $$, icon(), cls()

   # Create: utils/time.js (150 lines)
   - ago(), duration()

   # Create: utils/format.js (200 lines)
   - scoreClass(), scoreBadge(), mergeChip(), etc.

   # Create: utils/api.js (150 lines)
   - api() function, error handling
   ```

2. **Phase 2: Extract UI Components**

   ```bash
   # Create: ui/modal.js (300 lines)
   - modal(), openTask(), openBrowser()

   # Create: ui/toast.js (100 lines)
   - toast(), addNote()

   # Create: ui/drawer.js (200 lines)
   - openDrawer(), closeDrawer(), drawer management

   # Create: ui/nav.js (150 lines)
   - renderNav(), navigation logic
   ```

3. **Phase 3: Extract Routes**

   ```bash
   # Create: routes/home.js (600 lines)
   - Home view, stats, dashboard

   # Create: routes/reviews.js (600 lines)
   - Reviews list, review detail

   # Create: routes/connections.js (400 lines)
   - GitHub, integrations setup

   # Create: routes/settings.js (400 lines)
   - User settings, preferences

   # Create: routes/projects.js (300 lines)
   - Project configuration

   # Create: routes/index.js (100 lines)
   - Route registry and initialization
   ```

4. **Phase 4: Extract Components**

   ```bash
   # Create: components/review-card.js (300 lines)
   - reviewListItem(), review display

   # Create: components/feedback-points.js (400 lines)
   - pointsHtml(), bindPoints(), point rendering

   # Create: components/run-modal.js (300 lines)
   - runCommandModal(), runAgentModal()

   # Create: components/idea-form.js (200 lines)
   - openIdeaForm(), rule ideas UI
   ```

5. **Phase 5: Create app.js Entry Point (500 lines)**
   ```javascript
   // Import all modules
   import * as utils from './utils/index.js';
   import * as ui from './ui/index.js';
   import * as routes from './routes/index.js';
   import * as components from './components/index.js';

   // Initialize
   export function init() { ... }
   export function route() { ... }
   export function load(full = false) { ... }
   ```

**Estimated Time:** 6-8 hours

---

## 2. `src/dashboard/server.mjs` (2,497 lines → 3-4 files)

### Current Structure Analysis

Contains:

- API route handlers (100+ endpoints)
- Middleware
- Job management
- Utilities
- Main server setup

### Proposed Split

```
src/dashboard/
├── server.mjs             # Main server & HTTP setup (400 lines)
├── routes/
│   ├── api.mjs           # API endpoints (800 lines)
│   ├── jobs.mjs          # Job management (400 lines)
│   └── webhooks.mjs      # GitHub webhooks (300 lines)
├── middleware/
│   ├── auth.mjs          # Authentication (200 lines)
│   └── errors.mjs        # Error handling (100 lines)
└── lib/
    ├── job-runner.mjs    # Job execution (400 lines)
    └── utils.mjs         # Helpers (200 lines)
```

### Implementation Steps

1. **Extract API Routes**

   ```bash
   # Create: routes/api.mjs (800 lines)
   - All GET/POST endpoints
   - Response formatting
   - Data fetching
   ```

2. **Extract Job Management**

   ```bash
   # Create: routes/jobs.mjs (400 lines)
   - Job status endpoints
   - Job streaming
   - Job querying

   # Create: lib/job-runner.mjs (400 lines)
   - Job execution logic
   - Process management
   ```

3. **Extract Middleware**

   ```bash
   # Create: middleware/auth.mjs (200 lines)
   - Authentication checks

   # Create: middleware/errors.mjs (100 lines)
   - Error handling
   ```

4. **Keep server.mjs Small**
   ```javascript
   // Main server setup only
   - Express app creation
   - Route registration
   - Middleware setup
   - Server start
   ```

**Estimated Time:** 3-4 hours

---

## 3. `hooks/guardrails.mjs` (1,147 lines → 2 files)

### Proposed Split

```
hooks/
├── guardrails.mjs         # Main guardrails logic (600 lines)
└── lib/
    ├── checkers.mjs      # Individual check functions (300 lines)
    └── utils.mjs         # Helper functions (200 lines)
```

### Implementation Steps

1. **Extract Checkers**

   ```bash
   # Create: lib/checkers.mjs (300 lines)
   - M1: Can't delete/reset
   - M2: Can't install packages
   - M3: Can't call curl/wget
   - etc. (each guard rule as separate function)
   ```

2. **Extract Utilities**

   ```bash
   # Create: lib/utils.mjs (200 lines)
   - Helper functions
   - Validation utilities
   - Formatting
   ```

3. **Keep guardrails.mjs**
   ```javascript
   // Main guard orchestration
   - Import checkers
   - Main evaluate() function
   - Guard registry
   ```

**Estimated Time:** 1-2 hours

---

## 📋 Implementation Checklist

### app.js Refactoring

- [ ] Create `utils/` directory structure
- [ ] Extract `utils/dom.js`
- [ ] Extract `utils/time.js`
- [ ] Extract `utils/format.js`
- [ ] Extract `utils/api.js`
- [ ] Create `ui/` directory structure
- [ ] Extract `ui/modal.js`
- [ ] Extract `ui/toast.js`
- [ ] Extract `ui/drawer.js`
- [ ] Extract `ui/nav.js`
- [ ] Create `routes/` directory structure
- [ ] Extract `routes/home.js`
- [ ] Extract `routes/reviews.js`
- [ ] Extract `routes/connections.js`
- [ ] Extract `routes/settings.js`
- [ ] Extract `routes/projects.js`
- [ ] Extract `routes/index.js`
- [ ] Create `components/` directory structure
- [ ] Extract `components/review-card.js`
- [ ] Extract `components/feedback-points.js`
- [ ] Extract `components/run-modal.js`
- [ ] Extract `components/idea-form.js`
- [ ] Refactor app.js as entry point
- [ ] Update all imports
- [ ] Test in browser

### server.mjs Refactoring

- [ ] Extract `routes/api.mjs`
- [ ] Extract `routes/jobs.mjs`
- [ ] Extract `routes/webhooks.mjs`
- [ ] Extract `middleware/auth.mjs`
- [ ] Extract `middleware/errors.mjs`
- [ ] Extract `lib/job-runner.mjs`
- [ ] Extract `lib/utils.mjs`
- [ ] Refactor server.mjs as entry point
- [ ] Update all imports
- [ ] Run tests

### guardrails.mjs Refactoring

- [ ] Extract `lib/checkers.mjs`
- [ ] Extract `lib/utils.mjs`
- [ ] Refactor guardrails.mjs
- [ ] Update all imports
- [ ] Test guardrails

---

## 🎯 Benefits After Refactoring

| Aspect              | Before          | After                 |
| ------------------- | --------------- | --------------------- |
| **Maintainability** | Difficult       | Easy                  |
| **Testability**     | Hard to test    | Unit test each module |
| **Reusability**     | Monolithic      | Modular               |
| **Code Review**     | 100+ file diffs | Focused diffs         |
| **Onboarding**      | Overwhelming    | Clear structure       |
| **Performance**     | Huge JS file    | Lazy loading possible |

---

## 🔄 Migration Strategy

### Without Breaking Changes

1. **Keep exports from original files**

   ```javascript
   // app.js (after split)
   export { default as home } from './routes/home.js';
   export { default as api } from './utils/api.js';
   export * from './ui/index.js';
   export * from './components/index.js';
   ```

2. **Use index.js files for clean imports**

   ```javascript
   // routes/index.js
   export { home } from './home.js';
   export { reviews } from './reviews.js';
   export { connections } from './connections.js';
   // etc.
   ```

3. **Update HTML imports gradually**
   ```html
   <!-- Before -->
   <script src="app.js"></script>

   <!-- After (bundled) -->
   <script type="module" src="app.js"></script>
   ```

---

## ⏱️ Total Estimated Time

| Phase          | Time | Total  |
| -------------- | ---- | ------ |
| app.js         | 6-8h | 6-8h   |
| server.mjs     | 3-4h | 9-12h  |
| guardrails.mjs | 1-2h | 10-14h |
| Testing & QA   | 2-3h | 12-17h |

**Recommended:** Break into sprints

- **Sprint 1:** app.js utilities & UI (2-3 days)
- **Sprint 2:** app.js routes (2-3 days)
- **Sprint 3:** server.mjs (1-2 days)
- **Sprint 4:** guardrails.mjs + testing (1 day)

---

## 🚀 Starting the Refactoring

To begin, let me know which file you'd like to start with:

1. **Option A:** Start with `app.js` (highest impact, most complex)
2. **Option B:** Start with `server.mjs` (moderate complexity)
3. **Option C:** Start with `guardrails.mjs` (simplest, good practice)
4. **Option D:** Automate the split for all three (I can try to refactor them)

Which would you prefer?
