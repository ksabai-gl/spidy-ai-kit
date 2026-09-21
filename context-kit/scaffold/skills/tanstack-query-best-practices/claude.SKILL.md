---
name: tanstack-query-best-practices
description: >
  TanStack Query (React Query) best practices for {{REPO_NAME}}. Use when writing or reviewing data
  fetching, caching, or mutation code under `src/api/` or wherever this repo calls `useQuery`,
  `useMutation`, or `useSuspenseQuery`. Skip when this repo does not depend on `@tanstack/react-query`.
metadata:
  version: 1.0.0
---

# TanStack Query best practices — {{REPO_NAME}}

Referenced by `/code-review` and `/generate-code`. See
`docs/best-practices-catalog.template.md` for the severity-tier convention this file follows.

## Quick reference (rule-ID prefixes)

| Prefix | Area |
|---|---|
| `qk-` | Query keys |
| `cache-` | Caching / invalidation |
| `mut-` | Mutations |
| `err-` | Error handling |

## CRITICAL

- **`qk-1`** — Query keys are arrays starting with the resource name: `['candidates', id]`, not a bare
  string.
- **`qk-2`** — Every variable the query result depends on (filters, page, id) is part of the key, so a
  changed filter can't serve a stale cached result.
- **`cache-1`** — Do not disable caching (`staleTime: 0` everywhere) as a fix for a stale-data bug — find
  the missing key/invalidation instead.

## HIGH

- **`mut-1`** — Mutations that change data a query already cached call `invalidateQueries` (or update the
  cache directly) for the affected key(s) on success.
- **`mut-2`** — Optimistic updates roll back on error using the value captured in `onMutate`, not by
  refetching blind.
- **`err-1`** — Query/mutation errors are surfaced to the user (toast, inline message) — not swallowed with
  an empty `onError`.

## MEDIUM

- **`cache-2`** — Prefer `staleTime` tuned to how often the data actually changes over refetching on every
  focus/mount by default.
- **`qk-3`** — Shared query-key factories live in one place per resource (e.g. `candidateKeys.ts`), not
  duplicated inline across components.

## LOW

- **`cache-3`** — Use `select` to shape data at the query level instead of re-deriving it in every
  component that consumes the query.

## Do NOT

- Fetch the same resource with both `useQuery` and a manual `useEffect` + `fetch` in the same repo — pick
  one pattern and follow the existing one.
- Invent a query client config that isn't already in this repo's `QueryClientProvider` setup.
