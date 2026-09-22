---
applyTo: "src/routes/**/*,src/router*,src/**/*route*"
description: TanStack Router best practices — route definitions, search params, loaders, navigation.
---

Follow `.claude/skills/tanstack-router-best-practices/SKILL.md` (source of truth). Route and search params
are typed/validated, not read as untyped strings. Data a route needs is fetched in its loader, not a
post-mount effect. URL-driven UI state (filters, tabs, pagination) lives in search params, not local state.
