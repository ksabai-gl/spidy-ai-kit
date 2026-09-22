---
name: tanstack-router-best-practices
description: >
  TanStack Router best practices for {{REPO_NAME}}. Use when defining or reviewing routes, loaders,
  search params, or navigation under `src/routes/` or wherever this repo uses `createFileRoute`,
  `useNavigate`, or `useSearch`. Skip when this repo does not depend on `@tanstack/react-router`.
metadata:
  version: 1.0.0
---

# TanStack Router best practices — {{REPO_NAME}}

Referenced by `/code-review` and `/generate-code`. See
`docs/best-practices-catalog.template.md` for the severity-tier convention this file follows.

## Quick reference (rule-ID prefixes)

| Prefix | Area |
|---|---|
| `rt-` | Route definitions |
| `sp-` | Search params |
| `load-` | Loaders / data |
| `nav-` | Navigation |

## CRITICAL

- **`rt-1`** — Route params and search params are validated/typed (`validateSearch`, a schema, or the
  router's generated types) — not read as untyped strings off `useParams`/`useSearch`.
- **`load-1`** — Data a route needs to render is fetched in that route's `loader`, not in a `useEffect`
  after the component mounts, so navigation and preloading actually wait on it.

## HIGH

- **`sp-1`** — Search params that drive UI state (filters, pagination, tabs) live in the URL via
  `useSearch`/`Link`'s `search` prop, not in local component state that resets on refresh.
- **`nav-1`** — Programmatic navigation uses `useNavigate`/`<Link>` with typed `to`/`params`, not
  `window.location` or a hand-built string path.
- **`load-2`** — Loader errors are handled with the route's `errorComponent` (or thrown as a typed error),
  not swallowed silently inside the loader.

## MEDIUM

- **`rt-2`** — Route trees mirror the folder structure this repo already uses; don't hand-roll a route
  config when file-based routing is already in place.
- **`load-3`** — Loaders that can run in parallel with a route's own query (via `tanstackQuery`
  integration or `Promise.all`) aren't serialized unnecessarily.

## LOW

- **`nav-2`** — Prefer `preload="intent"` (hover/focus preloading) on high-traffic links over no
  preloading at all, when the route's loader is cheap enough.

## Do NOT

- Duplicate a route's loader data fetch inside the component with `useQuery` unless the integration
  pattern in this repo (see `tanstack-integration-best-practices`) explicitly calls for it.
- Invent a router config (basepath, trailing slash behavior) that isn't already in this repo's router
  setup.
