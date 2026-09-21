---
applyTo: "src/api/**/*,src/**/*queries*,src/**/*mutations*"
description: TanStack Query best practices — query keys, caching, mutations, error handling.
---

Follow `.claude/skills/tanstack-query-best-practices/SKILL.md` (source of truth). Query keys are arrays
starting with the resource name and include every dependency the result varies on. Mutations invalidate or
update the affected cache on success. Errors are surfaced to the user, never swallowed silently.
