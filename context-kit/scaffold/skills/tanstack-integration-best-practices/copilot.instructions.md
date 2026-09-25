---
applyTo: "src/routes/**/*,src/api/**/*,src/**/*queries*"
description: TanStack Query + Router integration — loader/query coordination, prefetching, SSR hydration.
---

Follow `.claude/skills/tanstack-integration-best-practices/SKILL.md` (source of truth). A route loader that
needs query data should use `ensureQueryData` with the same key/options as the component's `useQuery`, not
a separate uncoordinated fetch. SSR hydration reuses the server's dehydrated query state.
