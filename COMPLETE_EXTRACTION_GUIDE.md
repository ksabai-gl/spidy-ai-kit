# Complete Manual Code Extraction Guide

## Overview

This guide walks you through extracting 9,306 lines from 3 large files into ~30 modular files, following industry standards.

**Current Status:**

- ✅ Utilities created (480 lines)
- ✅ Constants created (197 lines)
- ✅ Template files created
- ⏳ **Manual extraction needed** (~8-11 hours)

---

## Phase 1: Extract app.js Routes (1-2 hours)

### Step 1: Extract ROUTES.home

**File to Edit:** `src/dashboard/public/routes/home.js`

**What to do:**

1. Open `src/dashboard/public/app.js`
2. Find `ROUTES.home = async (view) => {` (line 4503)
3. Copy from line 4503 to line 4645 (the closing `};`)
4. Paste into `src/dashboard/public/routes/home.js`

**Replace in home.js:**

```javascript
// At the top, add imports:
import { $, $$, esc, icon, api, ago, toast, reload, route } from '../utils/index.js';
import { ICON } from '../constants/index.js';
import { scoreBadge, mergeChip, emptyState, reviewListItem, bindReviewLinks } from '../components/index.js';
import { quickTask, latestReviews, stat } from './helpers.js';

// Keep the ROUTES.home = async (view) => { ... } code as-is
```

**After paste, delete these references in the extracted code:**

- Lines that reference global `S`, `homeRepo` - these need to be passed as parameters or imported
- Any call to `setTitle()` - import it
- Lines referencing `ROUTES` within home - create local versions

### Step 2: Extract ROUTES.reviews

**File:** `src/dashboard/public/routes/reviews.js`  
**Code:** Lines 450-503 of app.js

Steps are identical to home route.

### Step 3: Extract ROUTES.connections

**File:** `src/dashboard/public/routes/connections.js`  
**Code:** Lines 2349-2585 of app.js

### Step 4: Extract ROUTES.settings

**File:** `src/dashboard/public/routes/settings.js`  
**Code:** Lines 2586-2916 of app.js

### Step 5: Extract ROUTES.projects

**File:** `src/dashboard/public/routes/projects.js`  
**Code:** Lines 5073-5200 (estimate) of app.js

---

## Phase 2: Extract Component Functions (30-45 minutes)

### File: `src/dashboard/public/components/review-card.js`

Extract these functions from app.js:

- `reviewListItem()` - line ~428
- `bindReviewLinks()` - line ~440

```javascript
import { $$, esc } from '../utils/index.js';
import { scoreBadge, mergeChip, ago, prLabel } from './helpers.js';

export function reviewListItem(r) {
  const l = r.latest || {};
  return `<div class="list-item" data-review="${esc(r.repo)}/${esc(r.tag)}">
    ${scoreBadge(l.score)}
    <div class="grow">
      <div class="ellipsis"><b>${esc(prLabel(r))}</b> <span class="muted">· ${esc(r.repo)}</span></div>
      <div class="ellipsis muted small">${esc(r.title)}</div>
    </div>
    <div class="row" style="justify-content:flex-end">${mergeChip(l.merge)}<span class="faint small">${ago(r.updated)}</span></div>
  </div>`;
}

export function bindReviewLinks(root) {
  $$('[data-review]', root).forEach((el) => (el.onclick = () => (location.hash = `#/review/${el.dataset.review}`)));
}
```

### File: `src/dashboard/public/components/feedback-points.js`

Extract point-related rendering functions from app.js

### File: `src/dashboard/public/ui/modal.js`

Extract modal dialog functions - search for functions containing "modal" or dialog logic in app.js

### File: `src/dashboard/public/ui/drawer.js`

Extract drawer/sidebar functions

---

## Phase 3: Update app.js (1-2 hours)

### Step 1: At the top of app.js, add imports

After the existing constants/utilities, add:

```javascript
// Routes
import { ROUTES as homeRoute } from './routes/home.js';
import { ROUTES as reviewsRoute } from './routes/reviews.js';
import { ROUTES as connectionsRoute } from './routes/connections.js';
import { ROUTES as settingsRoute } from './routes/settings.js';
import { ROUTES as projectsRoute } from './routes/projects.js';

// Components
import { reviewListItem, bindReviewLinks } from './components/review-card.js';

// UI
import { openModal, closeModal } from './ui/modal.js';
import { openDrawer, closeDrawer } from './ui/drawer.js';
```

### Step 2: Merge route definitions

After `const ROUTES = {};` add:

```javascript
Object.assign(ROUTES, homeRoute, reviewsRoute, connectionsRoute, settingsRoute, projectsRoute);
```

### Step 3: Delete extracted code

Remove these line ranges from app.js (in order, so line numbers update):

- ROUTES.home (lines 4503-4645)
- ROUTES.projects (lines ~5073-5200)
- ROUTES.settings (lines ~2586-2916)
- ROUTES.connections (lines ~2349-2585)
- ROUTES.reviews (lines ~450-503)

---

## Phase 4: Extract server.mjs (2-3 hours)

### File: `src/dashboard/lib/job-runner.mjs`

Extract job execution logic (~400 lines)

### File: `src/dashboard/middleware/auth.mjs`

Extract authentication middleware

### File: `src/dashboard/routes/api.mjs`

Extract all `/api/*` endpoints (~800 lines)

**Pattern for extraction:**

```javascript
// server.mjs - BEFORE
app.post('/api/jobs/:id/stop', async (req, res) => {
  // 50 lines of job management code
});

// routes/api.mjs - AFTER
export async function handleJobStop(req, res) {
  // Same 50 lines
}

// server.mjs - Import and use
import { handleJobStop } from './routes/api.mjs';
app.post('/api/jobs/:id/stop', handleJobStop);
```

---

## Phase 5: Extract guardrails.mjs (1-2 hours)

### File: `hooks/lib/checkers.mjs`

Extract guard rule definitions (~300 lines)

### File: `hooks/lib/utils.mjs`

Extract guard utilities (~200 lines)

---

## Checklist

```
ROUTES EXTRACTION
☐ home.js - extract ROUTES.home
☐ reviews.js - extract ROUTES.reviews
☐ connections.js - extract ROUTES.connections
☐ settings.js - extract ROUTES.settings
☐ projects.js - extract ROUTES.projects
☐ index.js - export all routes

COMPONENTS EXTRACTION
☐ review-card.js - reviewListItem, bindReviewLinks
☐ feedback-points.js - points rendering
☐ index.js - export all components

UI EXTRACTION
☐ modal.js - modal functions
☐ drawer.js - drawer functions
☐ index.js - export all UI

APP.JS UPDATES
☐ Add import statements at top
☐ Delete extracted route definitions
☐ Delete extracted component functions
☐ Verify app.js is now < 1000 lines
☐ Run: npm run lint --fix

SERVER.MJS EXTRACTION
☐ api.mjs - extract API routes
☐ auth.mjs - extract auth middleware
☐ job-runner.mjs - extract job execution
☐ Verify server.mjs is now < 500 lines
☐ Run: npm run lint --fix

GUARDRAILS.MJS EXTRACTION
☐ checkers.mjs - extract guard rules
☐ utils.mjs - extract utilities
☐ Verify guardrails.mjs is now < 300 lines
☐ Run: npm run lint --fix

FINAL VERIFICATION
☐ No file over 800 lines
☐ All imports resolve correctly
☐ npm run quality passes
☐ npm run test passes
☐ Dashboard starts: npm run dashboard
```

---

## Common Issues & Fixes

### "Cannot find module" error

**Problem:** After extraction, you get `Cannot find module './routes/home.js'`

**Fix:**

1. Check the file actually exists in that directory
2. Verify the import path is relative (starts with `./`)
3. Check for typos in filename

### "X is not defined" error

**Problem:** Extracted code references a global that wasn't imported

**Fix:**

1. Find where X is defined in app.js
2. Add `import { X } from '...'` to your extracted file
3. Or pass X as a parameter to the function

### Code stops working after extraction

**Problem:** Route renders but no event handlers work

**Fix:**

1. Check that all references to `$`, `$$`, `esc`, etc. are imported
2. Verify DOM event handlers are reattached after extraction
3. Look for functions called by handlers that need to be imported too

---

## Token Usage Tips

- Extract one route at a time and test it
- Commit after each successful extraction with `git add . && git commit -m "Extract ROUTES.{name}"`
- If you hit token limits, switch to a fresh session
- Use the MEMORY.md file to track progress

---

## Estimated Completion: 8-11 hours

Break it into sessions:

- **Session 1 (2h):** Extract first 2 routes, test, commit
- **Session 2 (2h):** Extract remaining 3 routes, test, commit
- **Session 3 (1.5h):** Extract components & UI
- **Session 4 (2h):** Clean up app.js, test
- **Session 5 (2h):** Extract server.mjs
- **Session 6 (1.5h):** Extract guardrails.mjs, final testing

Good luck! You've got this! 🚀
