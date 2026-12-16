# Guardrails.mjs Extraction Guide

## Extraction Plan

Split `hooks/guardrails.mjs` (1,147 lines) into:

### hooks/lib/checkers.mjs (~300 lines)

Extract individual guard rule functions:

- M1: Can't delete/reset checks
- M2: Can't install packages checks
- M3: Can't call curl/wget checks
- M4-M8: Other specific guard rules
- Each as a separate, reusable function

### hooks/lib/utils.mjs (~200 lines)

Extract helper utilities:

- redaction functions
- pattern matching
- validation helpers

### Keep in guardrails.mjs (~650 lines)

- Main evaluate() orchestrator
- Guard registry
- Error handling
- Main exports

## Steps

1. Extract each guard rule to separate functions
2. Create lib/checkers.mjs with rule functions
3. Create lib/utils.mjs with helpers
4. Update guardrails.mjs to import and use them
5. Test all guards are working

---

Estimated completion time: 1-2 hours
