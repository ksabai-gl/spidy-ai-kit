# Manual Refactoring Guide

## What Was Automated

✅ Created directory structure
✅ Created template files for routes and components
✅ Created barrel exports
✅ Identified extraction points

## What Needs Manual Extraction

The following functions and logic need to be manually extracted from `src/dashboard/public/app.js` and placed into the appropriate files:

### From app.js → routes/home.js

- `latestReviews()` function
- `stat()` function
- `quickTask()` function
- `ROUTES.home` handler (~400 lines)

### From app.js → routes/reviews.js

- `filters` object
- `ROUTES.reviews` handler (~50 lines)
- Review filtering logic

### From app.js → routes/connections.js

- `ROUTES.connections` handler (~300 lines)
- GitHub connection logic
- OAuth integration display

### From app.js → routes/settings.js

- `ROUTES.settings` handler (~200 lines)
- Settings UI and logic

### From app.js → routes/projects.js

- `ROUTES.projects` handler (~150 lines)
- Project configuration

### From app.js → components/review-card.js

- `reviewListItem()` function
- `bindReviewLinks()` function
- Review component HTML

### From app.js → components/feedback-points.js

- `pointsHtml()` function (~200 lines)
- `bindPoints()` function
- Point filtering logic

## Steps to Complete

1. **For each file**: Read the section from app.js
2. **Copy**: The identified function/logic
3. **Paste**: Into the template file at routes/ or components/
4. **Update imports**: Make sure all utility imports are present
5. **Remove from app.js**: Delete the extracted code
6. **Update ROUTES object**: Make sure it references the imported handlers

## Testing

After extraction:

1. Run `npm run lint` - check for errors
2. Run `npm run format` - fix formatting
3. Run `npm run validate` - validate structure
4. Open dashboard in browser - test all pages

## Example Extraction

**From app.js:**

```javascript
const stat = (label, value, hint) => `<div class="card stat">...</div>`;
```

**To routes/home.js:**

```javascript
import { esc } from '../utils';

export function stat(label, value, hint) {
  return `<div class="card stat">
    <div class="label">${esc(label)}</div>
    <div class="value">${esc(value)}</div>
    <div class="hint">${esc(hint)}</div>
  </div>`;
}
```

---

Estimated completion time: 4-6 hours of focused extraction work.
