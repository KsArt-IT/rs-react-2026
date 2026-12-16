# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Router choice

- **Did:** Read the task together; studied routing concepts before choosing a router. No code changes yet.
- **Options considered:** React Router vs TanStack Router. Criteria: API for nested layouts / params / search params (incl. typing & validation of search), data-loading model, learning cost & bundle size, how the choice pairs with later state/query choices ("library paths"). Reading: `docs/router.md` → _Getting Started_ / _API Reference_; TanStack Router official docs.
- **Decision & justification:** React Router — "learn the standard tool that appears most in the course theory and in job listings; lower entry barrier." Student's analysis: nested `<Route>` + `<Outlet />`, `useParams()` / `useSearchParams()`; search values are strings, so parsing/validation (e.g. `page` → number) is written by hand; link type-safety is weak (strings); bundle cost judged roughly equal.
- **Concepts explained:** path params vs search params (`useParams` vs `useSearchParams`, values are always strings, query string doesn't affect route matching); `Outlet` and nested routes (parent stays mounted, only the outlet content changes), index routes, pathless layout routes; URL state survives reload/sharing, component state doesn't.
- **TODO:** Verify the bundle-size claim against actual build output once the router is installed.

## 2026-12-16 — React Router mode: declarative vs data

- **Did:** Decision only, no code yet.
- **Options considered:** Declarative mode (`<BrowserRouter>` + `<Routes>`, data fetched in components) vs data mode (`createBrowserRouter` + loaders/actions). Criteria: app size, where loading/error states live, testability, overlap with a future query library. Reading: `docs/router.md` → _Getting Started_ and data-router links.
- **Decision & justification:** Declarative — "simpler entry and simpler tests; data is loaded with hooks (`useEffect` + `fetch`) whose dependencies come from the URL. It combines with any later data option (manual fetch, TanStack Query, RTK Query), and loaders would not duplicate a query library's work." Student acknowledged the trade-offs: fetch starts after render, possible flicker and request waterfalls.
- **Concepts explained:** —
- **TODO:** Next decision — URL schema for page / search / selected item. Plan effect cleanup for stale responses when the URL changes quickly.

## 2026-12-16 — URL schema for page / search / details

- **Did:** Decision only, no code yet.
- **Options considered:** Path param + query (`/characters/42?page=2&search=rick`) vs everything in the path (`/2/42`) vs everything in the query (`/?page=2&search=rick&details=42`). Criteria: shareable links / reload, back/forward behavior, closing details without losing page/search, "resource vs filter". Reading: `docs/router.md` → _Basic Routing_ (URL values) and _Hooks_ (`useParams`, `useSearchParams`).
- **Decision & justification:** `/characters/:id?page=2&search=rick` — list at `/characters`, details as a nested `:id` route rendered via `Outlet`, `page` and `search` in the query — "это выполняет Feature 4 и FAQ, хотя при навигации придётся сохранять query."
- **Concepts explained:** —
- **TODO:** Keep the query string on item links and on the close control. Still to decide: what `/` does (redirect to `/characters?page=1`?) and how an invalid `page` is handled. Carried over: verify bundle size.
