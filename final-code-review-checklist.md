# Final Code Review & Production Readiness Checklist

**When to use:** Paste this into Cursor *after* implementation is complete, before opening a PR. This is the third step in the workflow — task brief → implementation → this validation pass.

**How to use:** Paste the checklist below as-is into the AI IDE. Require the structured report at the end — do not accept "review complete" as an answer on its own.

---

Before marking this task as complete, perform a comprehensive review of all files changed as part of this implementation. **Do not limit the review to the files you intentionally modified — also validate any dependent or impacted files.**

## 1. Build & Compilation
- [ ] Project builds successfully
- [ ] No TypeScript compilation errors
- [ ] No runtime errors introduced by these changes
- [ ] Application starts successfully

## 2. Lint & Formatting
- [ ] Linting run on all changed files
- [ ] All lint errors and warnings resolved
- [ ] Formatting consistent with the project's standards
- [ ] Unnecessary formatting inconsistencies removed

## 3. Code Quality Review
Review every changed file for:
- [ ] Unused imports
- [ ] Unused variables
- [ ] Unused methods/functions
- [ ] Dead code
- [ ] Duplicate logic
- [ ] Redundant conditions
- [ ] Unnecessary comments
- [ ] Temporary debugging code (`console.log`, `debugger`, etc.)
- [ ] TODO/FIXME comments that should not be committed

## 4. Production Readiness
- [ ] No hardcoded values
- [ ] No magic numbers or strings
- [ ] Proper constants/enums used
- [ ] Proper error handling
- [ ] No silent failures
- [ ] Appropriate loading and empty states
- [ ] Edge cases handled
- [ ] Null/undefined checks in place
- [ ] Proper input validation
- [ ] No security issues introduced

## 5. Code Simplification
Review the implementation for:
- [ ] Over-engineering
- [ ] Unnecessary abstractions
- [ ] Unnecessary helper functions
- [ ] Excessive component nesting
- [ ] Duplicate business logic
- [ ] Opportunities to simplify while maintaining readability

*Prefer the simplest implementation that satisfies the requirements.*

## 6. Project Standards
Verify the implementation follows the project's existing conventions:
- [ ] Naming conventions
- [ ] Folder structure
- [ ] Architecture
- [ ] Existing coding patterns
- [ ] Existing reusable components
- [ ] Existing utilities/hooks/services

*Avoid introducing new patterns when an existing one already exists.*

## 7. Impact Analysis
- [ ] No unintended side effects
- [ ] Existing functionality remains intact
- [ ] No regressions
- [ ] Backward compatibility maintained
- [ ] Related features continue to work correctly

## 8. Performance Review
- [ ] No unnecessary re-renders
- [ ] No duplicate API calls
- [ ] No inefficient computations
- [ ] No memory leaks
- [ ] No large object recreation
- [ ] No expensive operations inside render loops

*Optimize where appropriate.*

## 9. Final Verification
- [ ] All acceptance criteria satisfied
- [ ] Every changed file reviewed
- [ ] No remaining warnings or obvious improvements
- [ ] Implementation is clean, maintainable, and production-ready

---

## Expected Output

**Do not simply state that the review is complete.** Provide a report with the following sections:

### 1. Issues Found
List every issue identified. Include the file name and reason.

### 2. Fixes Applied
Describe every change made during the review.

### 3. Remaining Concerns
Mention any items that require manual review or product clarification.

### 4. Production Readiness Assessment
Confirm whether the implementation is production-ready. If not, explain what remains to be addressed.

---

*Do not stop until all changed files have been reviewed, cleaned up, validated, and verified for production readiness.*
