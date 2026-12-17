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

## 2026-12-17 — Concept: E2E testing with Playwright

- **Did:** Explained the E2E testing concept (Playwright): what it is, how it differs from unit/RTL tests, a non-task example (a shopping list), and the common mistake. No code.
- **Options considered:** — (concept only, no decision this step)
- **Decision & justification:** — (no decision made). Testing strategy and E2E scope are still Unresolved (not the student's call).
- **Concepts explained:** E2E vs unit/RTL (real browser and built app vs jsdom); Playwright = browser control + test runner; role-based locators; auto-waiting; testing behavior, not implementation. Reading: `docs/README.md` → E2E scope & structure (Playwright intro).
- **Skills used:** /explain
- **Explained back (student):** "E2E-тест запускает собранное приложение в настоящем браузере и проверяет реальные клики и URL, а RTL-тесты рендерят компоненты в jsdom с подставным MemoryRouter, поэтому E2E поймает то, что ломается только в реальной среде или ошибку сборки и конфигурации BrowserRouter."
- **TODO:** Next: the testing strategy decision (unit/RTL vs E2E split, network mocking).

## 2026-12-17 — CI e2e job failing (diagnosis)

- **Did:** Ran Playwright locally the same way CI does (`CI=1`, against the production build). 1 failed: the starter smoke test `e2e/example.spec.ts` expects a heading "Character catalog" on `/`. The routing rewrite removed that heading. The page snapshot at failure shows `/` redirects correctly and shows nav (Characters, About) and the `h2` "Characters". So the redirect works, and the test expectation is out of date. No code changed.
- **Options considered:** A) change the test to match the new start-page behavior, B) change the app so the expected heading exists again. Criteria: what a user should see on first load, whether the test checks behavior (heading/URL) rather than markup, and whether it should also check the URL after the redirect (open TODO from the router skeleton). Reading: `docs/README.md` → Playwright intro (Locators, `toHaveURL`).
- **Decision & justification:** A — change the test and also check the URL after the redirect: "тест должен соответствовать приложению, а не наоборот."
- **Concepts explained:** How to read Playwright's failure output and its page snapshot (error-context); `webServer` builds and previews the app before the tests run.
- **TODO:** Student fixes the spec or the app and pushes; confirm the CI e2e job is green.

## 2026-12-17 — Deploy pipeline (diagnosis)

- **Did:** Read the deploy workflow `pages.yml` on `main`. It runs only after the CI workflow succeeds on a `routing_*` push. The last run was skipped because the CI e2e job failed (see previous entry). The deploy builds with `--base=/rs-react-2026/routing/` and copies `index.html` to `404.html` so reloads on deep links work. Found a second problem the local e2e cannot catch: `BrowserRouter` in `main.tsx` has no `basename`. On Pages the path `/rs-react-2026/routing/` would match the `*` route (NotFound), and the absolute links (`/characters?page=1`, `/about`) would leave the app's base path. No code changed.
- **Options considered:** — (diagnosis; fixing it is a small concept step after the e2e fix)
- **Decision & justification:** Pending — the e2e fix (A/B) comes first.
- **Concepts explained:** How the Pages deploy depends on the CI result (`workflow_run`); Vite `base` vs the router's `basename`; why local `pnpm e2e` (base `/`) does not catch a base-path bug.
- **TODO:** Fix e2e → push → CI green → deploy runs. Then student sets the router basename (reading: `docs/router.md` → API Reference, `BrowserRouter` `basename`; Vite docs `import.meta.env.BASE_URL`) and checks the live URL: start page, nav links, reload on `/characters/1`.

## 2026-12-17 — E2E fix + router basename (CI green, deployed)

- **Did:** Student wrote both commits. `b7dd237`: the smoke spec now checks that `/` redirects (`toHaveURL(/\/characters\?page=1$/u)`) and that the "Characters" heading is shown. `1053009`: `BrowserRouter basename={import.meta.env.BASE_URL}` in `main.tsx`. CI run 50040378915 passed, then Pages deploy run 50040497670 succeeded. Student checked the live site at /rs-react-2026/routing/: the start page opens, nav works, and the custom 404 page is shown.
- **Options considered:** — (follows the A decision in the "CI e2e job failing" entry and the basename TODO in "Deploy pipeline")
- **Decision & justification:** A — see the "CI e2e job failing" entry. Basename comes from Vite's `BASE_URL` instead of a hardcoded path — student: "потому что Vite подставляет base из сборки, а при деплое он другой."
- **Concepts explained:** Playwright assertions wait on their own (`toHaveURL` waits for the redirect). Student checked a reload (F5) on the live deep link `/characters/1`: it stays on the same page (Pages serves the `404.html` copy of `index.html`).
- **TODO:** Heading locator `/characters/iu` is a substring match; consider `exact` or an anchored name once more headings exist. Still open: missing/invalid `page` handling (Deferred), testing strategy, E2E scope.

## 2026-12-17 — Invalid `page` handling: case 1, missing `page`

- **Did:** Decision only, no code yet. Revisits the item Deferred on 2026-12-16 (one case at a time).
- **Options considered:** A) replace the URL with a valid one, B) treat it as page 1 and leave the URL alone, C) error or empty state. Criteria: URL matches the visible page, what someone opening a shared link sees, back button (`replace` vs `push`), what is known before vs after the API responds. Reading: `docs/router.md` → _Hooks_ (`useSearchParams`, replacing params); Rick & Morty API docs.
- **Decision & justification:** `/characters` without `page` → A, replace the URL with `/characters?page=1` using `replace`, not `push` — "По ТЗ параметр страницы всегда должен быть в URL, даже по умолчанию (?page=1), и Feature 3 требует, чтобы URL всегда совпадал с видимой страницей."
- **Concepts explained:** `replace` vs `push` for a corrective redirect. Student: "при push «назад» вернёт на /characters и снова редирект, застрянет."
- **TODO:** Remaining cases: `?page=abc`, `?page=0`, `?page=999`.

## 2026-12-17 — Invalid `page` handling: case 2, non-numeric / out-of-range values

- **Did:** Decision only, no code yet.
- **Options considered:** Same A/B/C and criteria as case 1.
- **Decision & justification:** `?page=abc`, `?page=0` and any other invalid value (`-3`, `1.5`, empty string) → A, replace the URL with `?page=1` using `replace` — "B нарушает требование, что URL совпадает с экраном. C здесь не нужен: ничего не потеряно, человек хотел какой-то список, и первая страница ему подходит."
- **Concepts explained:** —
- **Strict parsing (student):** "парсить нужно строго, иначе Number('1abc') или parseInt пропустят мусор." So `2abc` is invalid and gets replaced. Correction made: `Number('1abc')` is `NaN` (it does not let it through); only `parseInt` does. The valid rule is a positive integer (`0` and `-3` are integers but invalid).
- **Leading zeros (student):** `?page=02` → replace with `?page=2` using `replace` — "Намерение понятно, 02 однозначно означает вторую страницу, поэтому, в отличие от abc или 0, пользователя не нужно отправлять на первую страницу, сохраняется страница 2." So there are two outcomes: normalize an unambiguous value, reset a meaningless one to page 1.
- **TODO:** Check that the parse rule also covers ` 2` (space) and the empty string (`Number('')` is `0`, already ruled invalid). Remaining case: `?page=999`.

## 2026-12-17 — Invalid `page` handling: case 3, page beyond the last one

- **Did:** Decision only, no code yet. This closes the item Deferred on 2026-12-16 (all four cases now decided).
- **Options considered:** Same A/B/C and criteria as case 1, plus: an out-of-range page is only known after the API responds.
- **Decision & justification:** `?page=999` → C, show "Страницы 999 не существует" with a link to `?page=1`, URL left as is — "значение выглядит валидным, и что страницы не существует, будет видно только после ответа API; не будем делать повторных запросов и не будем угадывать намерение пользователя."
- **Concepts explained:** Checked the real API: `GET /api/character?page=999` returns HTTP 404 with `{"error":"There is nothing here"}`. There is no `info.pages` in that response, so "page not found" has to be detected from the error response itself.
- **Error kinds (student):** "404 и 500 — промис выполняется успешно, а response.ok равен false, поэтому проверять нужно статус." Server error (5xx) → "Сервер не отвечает, попробуйте позже" + "Повторить"; network failure (`fetch` rejects) → "Нет соединения с интернетом" + "Повторить".
- **404 ambiguity (student):** "по ответу сервера они не различаются… различать нужно по контексту запроса, который знает само приложение." Student named two ways to handle a 404 when page > 1: (X) one neutral message "Ничего не найдено на этой странице" + link to `?page=1`, no extra request; (Y) an extra request for page 1 to find out which case it is. **Chose X** — "как и для ?page=999, не будем угадывать и делать дополнительные запросы, тесты тоже проще." This replaces the earlier "Страницы 999 не существует" text: any 404 at page > 1 shows the neutral message. A 404 at page 1 means the search found nothing.
- **API check:** a search with no matches (`?name=zzzzqqq`) and a search with too high a page (`?name=rick&page=99`) both return the same 404 `{"error":"There is nothing here"}` as `?page=999`.
- **TODO:** Exact wording of the "search found nothing" message (page 1, 404). Next: plan Feature 3 (pagination).
