# Personalized Dashboard Feature

## Feature: "My Assigned PRs" Card

Add a profile-specific section to the Home page showing PRs assigned to the logged-in user.

## What Will Be Added

**New Card on Home Page:**

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ ðŸ‘¤ My Assigned PRs                  â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ your-username                           â”‚
â”‚                                     â”‚
â”‚ Assigned to me:        5            â”‚
â”‚ â€¢ 2 waiting for review              â”‚
â”‚ â€¢ 1 needs attention                 â”‚
â”‚ â€¢ 2 in progress                     â”‚
â”‚                                     â”‚
â”‚ [View All] [Quick Review]           â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

## Implementation Details

### 1. User Detection

- Get logged-in user from:
  - `gh auth status` (current active account)
  - Or from saved GITHUB_TOKEN metadata
  - Falls back to config if set

### 2. PR Filtering

- Filter PRs where:
  - `assignee.login === currentUser`
  - From selected repo
  - Sort by: status (needs review first), then created date

### 3. Status Breakdown

- **Waiting for review**: Draft status = false, reviews.length === 0
- **Needs attention**: Has requested changes or critical findings
- **In progress**: Has approvals but not merged yet
- **Ready to merge**: All approvals, no changes requested

### 4. Quick Actions

```
[View All] â†’ Open full Pull Requests page filtered by assignee
[Quick Review] â†’ Open first unreviewed PR in review editor
[Refresh] â†’ Fetch latest data
```

## UI Placement

**Current Home Layout:**

```
Top: Project/Repo Selector
Middle: Stats Cards (Open PRs, Merged, Waiting for review, etc)
Bottom: Needs attention, Recently reviewed
```

**New Layout:**

```
Top: Project/Repo Selector
     â†“
NEW: "My Assigned PRs" Card (prominent, full width)
     â†“
Middle: Stats Cards
Bottom: Needs attention, Recently reviewed
```

## Technical Changes Needed

### Backend (dashboard/server.mjs)

1. Add endpoint: `GET /api/my-prs`
   - Returns PRs assigned to current user
   - Filters by selected repo
   - Includes status breakdown

### Frontend (dashboard/public/app.js)

1. Add `fetchMyPRs()` function
2. Create `My Assigned PRs` card component
3. Display on home page load
4. Add refresh capability
5. Link to full PR list with filter

## Example Data Flow

```javascript
// User logs in with gh
// Dashboard detects: your-username

// Home page loads
// Fetches: /api/my-prs?repo=kc-api-testing&user=your-username

// Response:
{
  user: "your-username",
  total: 5,
  status: {
    waitingForReview: 2,
    needsAttention: 1,
    inProgress: 2,
    readyToMerge: 0
  },
  prs: [
    { number: 29, title: "Connect module", state: "open", ... },
    { number: 28, title: "Inactive test", state: "open", ... },
    ...
  ]
}

// Display in card
```

## Implementation Priority

**Phase 1 (MVP):**

- âœ… Show "My Assigned PRs" count
- âœ… List PRs assigned to user
- âœ… Group by status
- âœ… Link to full PR view

**Phase 2 (Enhancement):**

- ðŸ”„ Quick actions (Review, Approve, Comment)
- ðŸ”„ Notifications for new assignments
- ðŸ”„ Keyboard shortcuts

**Phase 3 (Advanced):**

- ðŸ”„ Personalized filtering (by label, priority)
- ðŸ”„ Smart sorting (deadline, complexity)
- ðŸ”„ Suggested reviews

## Related Features

- **GitHub Multi-Account**: Switch accounts and see different PRs
- **OAuth Support**: Auto-detect user from OAuth login
- **Notifications**: Alert when new PRs assigned
- **Custom Rules**: Filter PRs by org-specific labels

## Configuration

User can customize in settings:

```json
{
  "dashboard": {
    "personalizedHome": true,
    "myPRsPosition": "top",
    "myPRsShowCount": 5,
    "autoRefreshMyPRs": true,
    "refreshIntervalSeconds": 300
  }
}
```

## Testing

**Test Cases:**

1. âœ… Single assigned PR â†’ Shows in card
2. âœ… Multiple assigned PRs â†’ Groups by status
3. âœ… No assigned PRs â†’ Shows "All caught up! ðŸŽ‰"
4. âœ… Repo switch â†’ Updates filtered list
5. âœ… Account switch â†’ Shows different user's PRs
6. âœ… Refresh â†’ Fetches latest data
7. âœ… Click actions â†’ Opens correct view

## Success Criteria

- âœ… User sees their assigned PRs immediately on home page
- âœ… Easy to distinguish from other PR stats
- âœ… Quick navigation to review PRs
- âœ… Works with multi-account setup
- âœ… Responsive on mobile/small screens

---

## Implementation Status

**Current:** Feature documented
**Next:** Implement in dashboard/public/app.js and dashboard/server.mjs
**Testing:** Create test cases
**Launch:** Merge to production

