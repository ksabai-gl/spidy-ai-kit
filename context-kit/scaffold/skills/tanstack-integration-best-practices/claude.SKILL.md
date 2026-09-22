---
name: tanstack-integration-best-practices
description: >
  Patterns for integrating TanStack Query with TanStack Router in {{REPO_NAME}} — coordinating route
  loaders with query cache, prefetching, and SSR/hydration. Use when a route loader also needs query data,
  or when a route calls `useQuery` for data its own loader could prefetch. Skip when this repo depends on
  only one of `@tanstack/react-query` / `@tanstack/react-router`, or neither.
metadata:
  version: 1.0.0
---

# TanStack Query + Router integration — {{REPO_NAME}}

Referenced by `/code-review` and `/generate-code`. See
`docs/best-practices-catalog.template.md` for the severity-tier convention this file follows. Assumes the
per-library rules in `tanstack-query-best-practices` and `tanstack-router-best-practices` are already
followed — this file only covers the seam between them.

## Quick reference (rule-ID prefixes)

| Prefix | Area |
|---|---|
| `int-` | Loader/query coordination |
| `pre-` | Prefetching |
| `ssr-` | SSR / hydration |

## CRITICAL

- **`int-1`** — A route loader that needs query data calls `queryClient.ensureQueryData(options)` with the
  **same query key/options** the component's `useQuery` uses — not a separate one-off fetch that produces
  a second, uncoordinated cache entry.
- **`ssr-1`** — If this repo renders routes on the server, hydration uses the dehydrated `QueryClient`
  state from the loader — the client never refetches on mount data the server already fetched.

## HIGH

- **`pre-1`** — Router-level preloading (`preload="intent"`/`defaultPreload`) is paired with
  `ensureQueryData` in the loader so hovering a link actually warms the query cache, not just the route
  code chunk.
- **`int-2`** — Query keys used in a loader and in the route component's `useQuery` are defined once (a
  shared key factory), not duplicated as separate literal arrays that can drift apart.

## MEDIUM

- **`pre-2`** — Parallel data needs in one route (multiple independent queries) are prefetched together in
  the loader (`Promise.all`), not sequentially.

## Do NOT

- Fetch the same resource once in the loader and again in the component via a second `useQuery` with a
  different key — that produces two cache entries for one resource.
- Add a `useEffect` fetch in a routed component to work around a loader that "isn't working" — fix the
  loader/query coordination instead.
