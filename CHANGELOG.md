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

## 2026-12-16 — Route tree (plan for Feature 2)

- **Did:** The student sketched the route tree, no code yet: `/` → `Layout` (nav + `Outlet`); index → redirect to `/characters?page=1`; `characters` → `CharactersPage` (list + search + pagination + `Outlet`) with an empty index route (nothing selected) and `:id` → `CharacterDetails`; `about` → `About`; `*` → `NotFound`.
- **Options considered:** Where details live (nested under `characters` vs a sibling route) and what `/` shows. Reading: `docs/router.md` → nested routes / `Outlet`.
- **Decision & justification:** Details are nested under `characters` — "CharactersPage рендерит Outlet рядом со списком, поэтому :id появляется рядом с ним. У Layout свой Outlet: в него попадают CharactersPage, About и NotFound." `/` redirects to `/characters?page=1` — "ТЗ требует, чтобы page всегда был в URL (?page=1 даже по умолчанию), а при показе списка прямо на / адрес остался бы без /characters и без page, и это нарушило бы и схему, и FAQ."
- **Concepts explained:** Text notation for a route tree (indent = nested route rendered in the parent's `Outlet`; index route; `:param`).
- **TODO:** Student implements the tree in code; check on reload/back with `pnpm dev`.

## 2026-12-16 — Router skeleton (Feature 2)

- **Did:** Student wrote it: `BrowserRouter` in `main.tsx`; route tree in `App.tsx` (`Layout` with `Header` nav + `Outlet`; index → `<Navigate to="/characters?page=1" replace />`; `characters` → `CharactersPage` with `Outlet` and nested `:id` → `CharacterDetails`; `about`; `*` → `NotFound`); placeholder pages under `src/pages/`, `Layout`/`Header` under `src/components/`; RTL smoke tests in `App.test.tsx` using `MemoryRouter` with initial entries. Student checked `/`, `/characters/5`, `/about`, `/qwerty` in `pnpm dev`. Lint, format, tests (4/4) and build all pass.
- **Options considered:** — (implemented the logged route tree)
- **Decision & justification:** Follows the route-tree entry. The empty index route under `characters` was left out of the code on purpose — student: "Когда ни один дочерний маршрут не совпал, <Outlet /> возвращает null… Пустой index для этого не нужен."
- **Concepts explained:** What `<Outlet />` renders when no child route matches (student explained it back).
- **TODO:** Testing strategy (unit vs E2E split, network mocking) is not decided yet. The redirect test checks the heading, not the resulting URL. `NotFound` still needs a clear message and a link back. Bundle size after adding the router: 260.87 kB (82.88 kB gzip); no baseline without the router to compare yet.

## 2026-12-16 — End of session: open decisions

- **Did:** Session closed. No code changes after the router skeleton.
- **Options considered:** Missing or invalid `page` (`/characters`, `?page=abc`, `?page=0`, `?page=999`): A) replace the URL with a valid one, B) treat it as page 1 and leave the URL alone, C) show an error or empty state; can differ per case. Criteria: "URL always matches the visible page", what a person opening the shared link sees, history / back button (`replace`), page 999 only known after the API responds. Reading: `docs/router.md` → _Hooks_ (`useSearchParams`, replacing params); Rick & Morty API docs.
- **Decision & justification:** Deferred by student — revisit at the start of the next session, before Feature 3.
- **Concepts explained:** —
- **TODO:** Testing strategy (unit/RTL vs E2E, network mocking) — Unresolved (not student's call), not asked yet. E2E scope and structure (Playwright) — Unresolved (not student's call), not asked yet.
