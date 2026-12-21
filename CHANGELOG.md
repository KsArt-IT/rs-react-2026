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

## 2026-12-17 — Where `page` is read and normalized (plan for Feature 3)

- **Did:** Decision only, no code yet.
- **Options considered:** Parse inside `CharactersPage` vs a separate function vs a custom hook. Criteria: how many jobs the page component already has, how easy the rules are to unit-test, what the page needs to know. Reading: `docs/router.md` → _Hooks_ (`useSearchParams`).
- **Decision & justification:** Two layers. A pure `parsePage(raw: string | null)` returns the page number plus a flag that the URL needs fixing (missing / non-number / `0` → 1; `02` → 2, flagged). A small hook reads `useSearchParams`, calls `parsePage`, does the `replace` in an effect when needed, and returns the ready number; `CharactersPage` only calls the hook and passes `page` on to data loading — "Страница и так отвечает за поиск, список, пагинацию и Outlet; если ещё и разбирать строки и исправлять URL, она станет перегруженной, а правила нормализации сложно тестировать, потому что их придётся проверять через рендер."
- **Concepts explained:** —
- **Keeping other params (student):** "setSearchParams с функцией, копирую prev и меняю только page." Reminder given: copy with `new URLSearchParams(prev)` instead of mutating `prev`, and pass `{ replace: true }` as the second argument.
- **TODO:** Define an explicit return type for `parsePage`. Student writes `parsePage` with unit tests first, then the hook.

## 2026-12-17 — `parsePage` with unit tests (Feature 3, step 1)

- **Did:** Student wrote `src/utils/parsePage.ts` (strict check `/^\d+$/u`, then `Number.isSafeInteger` and `>= 1`, canonical check `String(value) !== raw`), the `ParsedPage` type in `src/types/page.ts`, `DEFAULT_PAGE` in `src/constants/page.ts`, and `parsePage.test.ts` (canonical values, `null`, 10 invalid inputs incl. `+2` and `1e2`, leading zeros `02`/`002`/`010`, beyond the safe integer range). Reviewed: tests 20/20, lint and format clean (rerun by me).
- **Options considered:** — (implements the "Where `page` is read and normalized" decision)
- **Decision & justification:** Follows that entry. New edge case decided in code: whitespace (` 2`, `2 `) resets to page 1, while leading zeros keep the page — student: "пробел невидим в ссылке, это скорее ошибка копирования, чем намерение."
- **Concepts explained:** —
- **TODO:** The hook (`useSearchParams` + `replace` in an effect), then wire it into `CharactersPage`.

## 2026-12-17 — `usePage` hook (Feature 3, step 2)

- **Did:** Student wrote `src/hooks/usePage.ts`. It reads `useSearchParams` and calls `parsePage`. When `shouldReplace` is true, an effect calls `setSearchParams` with a function (copies `prev` via `new URLSearchParams(prev)`, sets only `page`) and `{ replace: true }`. Returns `number`. Reviewed: correct, and there is no loop.
- **Options considered:** — (implements the "Where `page` is read and normalized" decision)
- **Decision & justification:** Follows that entry. Student's no-loop reasoning: "после replace URL каноничный, parsePage возвращает shouldReplace: false, и эффект выходит сразу."
- **Concepts explained:** Correction to the student's claim that the effect fires "on every page change". `setSearchParams` is in the deps, and in react-router 8.5 its identity depends on `[navigate, searchParams]`. So the effect runs again on **any** query change (for example a future `?search=`), not only when `page` changes. That is harmless because of the early `return`.
- **URL cases (student):** "Меняем только page, остальное сохраняем." `/characters` → `get('page')` is `null` → `parsePage` gives 1 + `shouldReplace` → `?page=1`. `?search=rick` without `page` → `prev` keeps `search`, `set` adds `page`. Invalid `page` → `set` overwrites only `page`, `search` untouched. Canonical `page` → the effect returns at once, URL unchanged. Reviewed: correct.
- **Hook return on `/characters` (student):** "На обоих рендерах хук возвращает 1, значит page не меняется." Correct: render 1 is before the `replace`, render 2 is on `?page=1`, and both return 1.
- **TODO:** What data loading depends on is decided in the next entry. Next: a hook test with `renderHook` + `MemoryRouter`. Next: a hook test with `renderHook` + `MemoryRouter` (URL fixed, history entry replaced, other params kept). Then wire `usePage` into `CharactersPage`.

## 2026-12-17 — What data loading depends on

- **Did:** Decision only, no code yet.
- **Options considered:** A) values: the `page` number from `usePage` (later the `search` string); B) the whole `searchParams` object. Criteria: number of requests on `/characters` (the URL changes but `page` stays the same), how React compares dependencies, query params that do not affect the API response. Reading: react.dev → _Removing Effect Dependencies_, `useEffect` reference; `docs/router.md` → _Hooks_ (`useSearchParams`).
- **Decision & justification:** A — "запрос зависит только от того, что реально уходит в API." Student's reasoning: on `/characters`, A sends one request (`page` is 1 before and after the `replace`) and B sends two (after the `replace`, `searchParams` is a new object), so B also needs the first request cancelled. Any query param that does not affect the API would trigger an extra request with B.
- **Concepts explained:** Student: "React сравнивает зависимости через Object.is: числа и строки по значению, объекты по ссылке." Correct. Added: A still needs cleanup in the effect (`AbortController` or an ignore flag). The effect runs twice in dev StrictMode, and when the page changes quickly an older response can arrive after a newer one.
- **TODO:** Hook test (`renderHook` + `MemoryRouter`), then wire `usePage` and loading into `CharactersPage`.

## 2026-12-17 — How the `usePage` test sees the URL and history

- **Did:** Decision only, no test code yet.
- **Options considered:** Question asked: how can the test see the URL and replace vs push when `renderHook` returns only the hook's value? Reading: `docs/router.md` → _Hooks_ (`useLocation`, `useNavigationType`, `useNavigate`); RTL `renderHook` `wrapper` option.
- **Decision & justification:** A `wrapper` with `MemoryRouter` (`initialEntries`) and a small probe component next to the hook. The probe stores `useLocation()`, `useNavigationType()` (`'REPLACE'` / `'PUSH'`) and `useNavigate()` — "через сам renderHook их не узнать."
- **Concepts explained:** —
- **`useNavigate` in the probe (student):** "чтобы проверить, что хук заменил запись в истории, а не добавил новую."
- **Back-navigation scenario (student):** `initialEntries: ['/start', '/characters']`, the current entry is the last one ("с одной записью navigate(-1) некуда идти, и тест ничего бы не доказал"). Replace → history `['/start', '/characters?page=1']`, so back lands on `/start`. Push → `['/start', '/characters', '/characters?page=1']`, so back lands on `/characters`, where the hook fires again and the URL ends up as `/characters?page=1`. The test asserts `pathname === '/start'` — "при push пользователь застрял бы на списке и не смог уйти назад." Reviewed: correct.
- **TODO:** Done in the next entry.

## 2026-12-17 — `usePage` hook test (Feature 3, step 3)

- **Did:** Student wrote `src/hooks/usePage.test.tsx`. A `setup(entries)` helper renders the hook in a `MemoryRouter` wrapper with a `Probe` component. In an effect, `Probe` copies `useLocation()`, `useNavigationType()` and `useNavigate()` into a spy object. 5 tests: canonical `?page=5` (URL untouched, `'POP'`), missing page → `?page=1`, `02` → `?page=2` with value 2, `?search=rick` → `?search=rick&page=1`, and `['/start', '/characters?page=abc']` → `'REPLACE'`, then `navigate(-1)` inside `act()` lands on `/start`. Reviewed: tests 25/25, lint and format clean (rerun by me).
- **Options considered:** — (implements the "How the `usePage` test sees the URL and history" entry)
- **Decision & justification:** Follows that entry.
- **Concepts explained:** Review notes: (1) the `abc` case checks only history, not the value 1 or `?page=1`; (2) `spy as RouterSpy` casts away the `Partial`, so the types promise fields that may not be set yet; (3) the `initialIndex` parameter is never passed by any test; (4) `navigationType: string` could use the router's own type.
- **Failing on purpose (student):** with a temporary `replace: false` the history test fails at the first assertion: "expected 'PUSH' to be 'REPLACE'". Noted: the test stops there, so the `navigate(-1)` → `/start` check never ran with push.
- **Back-navigation check with push (student):** with the `navigationType` assertion commented out, the test fails with "expected '/characters' to be '/start'". That matches the student's prediction: going back lands on `/characters`, and the hook replaces it again.
- **Review notes fixed (student):** all four. (1) The `abc` test now also checks the value 1, `?page=1` and `NavigationType.Replace`. (2) The cast is gone: `let snapshot: RouterSnapshot | null` and a `getRouter()` that throws "Probe has not rendered" and reads the latest snapshot on every call. (3) `initialIndex` was removed. (4) `navigationType` is typed with the router's `NavigationType` (`Pop`, `Push`, `Replace`). `replace: true` and the commented assertion were restored. Checked by me: tests 25/25, lint, format and `tsc --noEmit` clean.
- **TODO:** Optional: the history test name no longer covers the `abc` normalization it now checks. Next: wire `usePage` into `CharactersPage` and plan data loading (deps on `page`, with cleanup).

## 2026-12-17 — End of session: open decisions

- **Did:** Session closed. Code from this session: `usePage` hook and its test (not committed yet, along with `parsePage`, its type, the constant and its tests).
- **Options considered:** Where the request code lives: A) inside `CharactersPage` (effect, `fetch`, loading/error state); B) a separate API function (e.g. `fetchCharacters(page, signal)`), with the effect and state in the page; C) the API function plus a custom hook (e.g. `useCharacters(page)`) that returns ready state. Criteria: what can be tested without rendering the page or mocking `fetch` in every test; where the 404 / 5xx / network distinction lives; how many jobs stay in `CharactersPage`; what changes if a query library comes later. Reading: react.dev → _Reusing Logic with Custom Hooks_, _You Might Not Need an Effect_ (fetching data).
- **Decision & justification:** Deferred by student — revisit at the start of the next session, before wiring `usePage` into `CharactersPage`.
- **Concepts explained:** —
- **TODO:** Testing strategy (unit/RTL vs E2E split, network mocking) — Unresolved (not student's call), not asked yet. E2E scope and structure (Playwright) — Unresolved (not student's call), not asked yet. Exact wording of the "search found nothing" message is still open.

## 2026-12-18 — Where the request code lives (plan for loading in `CharactersPage`)

- **Did:** Decision only, no code yet. Revisits the item Deferred on 2026-12-17.
- **Options considered:** A) everything inside `CharactersPage`; B) a separate API function, effect and state in the page; C) the API function plus a custom hook `useCharacters` that returns ready state. Criteria: what can be tested without rendering the page or mocking `fetch` everywhere; where the 404 / 5xx / network distinction lives; how many jobs stay in `CharactersPage`; what changes if a query library comes later. Reading: react.dev → _Reusing Logic with Custom Hooks_, _You Might Not Need an Effect_ (fetching data).
- **Decision & justification:** C — "Различение ошибок в одном месте, в функции API… Если появится TanStack Query или RTK Query, меняется только внутренность хука useCharacters, а сигнатура и страница остаются." Layers (student): the API function throws typed errors, the hook turns them into state, the page only shows the state and the `Outlet`.
- **Testing layers (student):** the API function is tested with a mocked `fetch` (404, 5xx, rejected request); the hook with a mocked API function; the page with a mocked hook. This covers part of the testing-strategy decision (unit/RTL layers and network mocking); the E2E split is still open.
- **Concepts explained:** —
- **Details (student):** a second hook with the same layout, `useCharacter(id)`. `useCharacters` depends on `[page, search]` and cancels stale requests with `AbortController`.
- **Abort vs network failure (student):** "Различать нужно по сигналу, а не по виду ошибки." Cancelling gives an `AbortError` with `signal.aborted === true`; a real network failure gives a `TypeError` while `signal.aborted` stays `false`. The API function rethrows an abort unchanged instead of mapping it to a network error. In `catch`, the hook checks `signal.aborted` and then calls no setter at all (no `setError`, `setData`, `setLoading(false)`). An abort while the body is being read is dropped the same way. Reviewed: correct. Reading: MDN `fetch()` → Exceptions, `AbortSignal`.
- **Stale success (student):** without a check, page 2's data reaches `setData` while the user is already on page 3. Fix: in the hook, `if (signal.aborted) return` before `setData` on the success path and before `setError` in `catch`. In the API function, as a backup, `signal.throwIfAborted()` after `await response.json()`, so an abort in that window takes the existing abort path. Reviewed: correct; the hook check is the real guard, because the same window also exists after the API function returns.
- **Planned test (student):** "json() разрешается, но abort() вызывается до выполнения продолжения"; page 2's data must not reach the screen. Note given: by the student's own test layers, the hook test mocks the API function, not `fetch`, so the scenario is two controllable promises (page 2, page 3): rerender with page 3, then resolve page 2.
- **TODO:** Shape of the hook's state and the error types — see the next entries.

## 2026-12-18 — Shape of the `useCharacters` state

- **Did:** Decision only, no code yet.
- **Options considered:** A) separate `useState` for `data`, `error`, `loading`; B) one `useState` holding a discriminated union on `status` (`'loading' | 'success' | 'error'`); C) `useReducer` with `start` / `success` / `failure` actions. Criteria: whether impossible combinations can exist and who prevents them, how many setter calls each transition needs, what the page shows when going from page 2 to 3, how easy the state is to check in a test. Reading: react.dev → _Choosing the State Structure_ (avoid contradictions), _Extracting State Logic into a Reducer_; TypeScript handbook → _Narrowing_ → discriminated unions.
- **Decision & justification:** B — "у loading нет полей data и error, TypeScript не даст их прочитать без проверки status… Один setState на переход, забыть нечего." Page 2 → 3: the state becomes `{ status: 'loading' }`, the old data disappears and a loading indicator is shown. Test check is one value: `expect(result.current).toEqual({ status: 'success', data })`.
- **Concepts explained:** —
- **TODO:** Error types thrown by the API function and how the `error` variant stores them.

## 2026-12-18 — Error types thrown by the API function

- **Did:** Decision only, no code yet.
- **Options considered:** A) `Error` subclasses (`NotFoundError`, `ServerError`, `NetworkError`) checked with `instanceof`; B) one `ApiError` class with `kind: 'not-found' | 'server' | 'network'` checked with a `switch`; C) no throwing, return a result union. Criteria: what the `error` state stores, whether TypeScript can check that every kind is handled, how to assert the thrown error in the API test, how C fits the logged "function throws, hook turns it into state" decision. Constraint noted: `erasableSyntaxOnly` is on, so class fields must be declared explicitly (no `constructor(public kind)`). Reading: MDN `Error` → custom error types; TypeScript handbook → _Narrowing_ → exhaustiveness checking (`never`).
- **Decision & justification:** B — one `ApiError` with `kind`; the hook state stores only `kind` — "Странице нужны текст и кнопка «Повторить», стек и сообщение ей не нужны." Exhaustiveness: `switch` on the union with a `default` branch that assigns the value to `never`, so a fourth kind that isn't handled breaks the build. C was rejected because it would change the already logged "function throws, hook turns it into state" decision.
- **Concepts explained:** —
- **Unexpected errors (student):** caught in the API function, which stays the boundary where everything ends up as an abort or an `ApiError`. A fourth kind, `'invalid-response'` (not merged into `'server'`, because the cause is different), shows "Не удалось обработать ответ сервера" + "Повторить". If the hook's `catch` still gets something else, "это ошибка в нашем собственном коде и скрывать её не будем" — rethrow it. Planned API tests: 200 with a non-JSON body, 200 with JSON without `results`, a wrong type of `info.pages`, all expecting `ApiError` with `kind: 'invalid-response'`.
- **Concepts explained:** A rethrow inside the async function in `useEffect` does not reach React or an Error Boundary. It becomes an unhandled promise rejection (console only) and the state stays `loading`. Checking the response shape without `any` means a type guard from `unknown`.
- **Catch-all (student):** so the screen never hangs on loading, the API function gets a general `catch`: any error that is not an abort and not an `ApiError` is turned into an `ApiError`. "Тогда в хук непредвиденное попадёт только при настоящем баге в самом хуке." Consequence noted: such a hook bug still ends up as a console-only unhandled rejection with the state stuck on `loading`; no Error Boundary path is planned.
- **Changed approach (student): errors told apart by where they happen, not by their type.** This replaces the catch-all above. Each step of the API function has its own narrow `try/catch`. The one around `await fetch(...)`: anything rejected there, except an abort, is `'network'` by definition. Outside those lines an unexpected error can only come from our own code — "это баг, скрывать его под видом сетевой ошибки или ответа сервера не нужно, его лучше увидеть в консоли и в тестах." Such errors are rethrown; the hook checks `instanceof ApiError` and rethrows anything else.
- **Concepts explained:** `response.json()` can also reject because the connection dropped while the body was being read (a network cause), not only because of invalid JSON.
- **TODO:** Done in the next entry.

## 2026-12-18 — API function `fetchCharacters` with unit tests

- **Did:** Student wrote `src/api/characters.ts` (`fetchCharacters(page, search, signal)`: builds `page` and `name` (only when the search is not empty) with `URLSearchParams`; a narrow `try/catch` around `fetch` (abort rethrown as is, anything else → `'network'` with `cause`); `!response.ok` → 404 `'not-found'`, any other status `'server'`; a narrow `try/catch` around `json()`; `signal.throwIfAborted()`; type guards `isRecord` / `isCharacter` / `isCharactersResponse` → `'invalid-response'`), `src/api/ApiError.ts` (explicit `kind` field, `ErrorOptions` passed to `super`), `ApiErrorKind` in `src/types/api.ts`, `Character` / `CharactersResponse` in `src/types/character.ts`, `API_URL` in `src/constants/api.ts`, and `src/api/characters.test.ts` (18 tests: request URL and signal, search encoding, 404/500/429, network, non-JSON body, dropped body read, 5 invalid shapes, 3 abort cases incl. abort after `json()` resolved). Checked by me: tests 43/43, coverage 100%, lint, format and `tsc --noEmit` clean.
- **Options considered:** — (implements the entries on request code location, error types and where errors are told apart)
- **Decision & justification:** Follows those entries. `kind` for the `json()` catch, decided in code: `SyntaxError` → `'invalid-response'`, anything else → `'network'` (a dropped connection while reading the body).
- **Concepts explained:** Review notes: (1) the `json()` catch tells errors apart by type inside one place, unlike the "by place" rule for `fetch`; fine as long as it is a conscious exception; (2) every non-404 status, including 4xx such as 400 and 429, becomes `'server'` with the text "Сервер не отвечает"; (3) `responseWithBody` uses `as unknown as Response` in tests, a real `Response` with `vi.spyOn(response, 'json')` would avoid the cast; (4) `kind` could be `readonly`.
- **Note 1 answered (student):** "у fetch один источник отказа (сеть), поэтому хватает места, а json() может отклониться по двум причинам: тело не разобралось и SyntaxError или связь оборвалась при чтении TypeError, и без типа их не разделить."
- **Note 2 decided (student):** keep the mapping (every non-404 status → `'server'`), but make the text neutral: "Сервер не смог обработать запрос, попробуйте позже" — "для 5xx и 429 подойдёт, оба состояния временные." Options were: A) keep as is, B) split 4xx from 5xx, C) keep `kind`, change the text. Reading: MDN HTTP status codes, Rick & Morty API docs. Noted: a 400 is not temporary, so "Повторить" will not help there, but the app's own requests should not produce a 400.
- **Retry (student):** a counter in state that is one of the effect's deps: `const [attempt, setAttempt] = useState(0)`, deps `[page, search, attempt]`. The hook returns `{ state, retry }`, where `retry` does `setAttempt((n) => n + 1)`, so pressing "Повторить" restarts the request with the same `page` and `search`.
- **TODO:** Notes 3–4 (test cast, `readonly kind`) at the student's discretion (not applied yet). The hook: see the next entry.

## 2026-12-18 — `useCharacters` hook with unit tests (review in progress)

- **Did:** Student wrote `src/hooks/useCharacters.ts`, `CharactersState` in `src/types/character.ts`, `src/utils/requestKey.ts` (`${page}|${search}|${attempt}`) with tests, and `src/hooks/useCharacters.test.ts` (16 tests: loading → success / error with only `kind`, refetch on page/search change and none on an equal re-render, two-page stale scenarios with deferred promises in both orders plus a stale error, abort on page change and on unmount, retry error → loading → success with the same arguments). Checked by me: tests 61/61, coverage 98.66%, lint, format and `tsc --noEmit` clean.
- **Options considered:** — (implements the entries on state shape, abort handling and retry)
- **Decision & justification:** Changed from the logged plan (`{ status: 'loading' }` at the start of the effect). The hook now stores only a settled result tagged with a request key `[page, search, attempt]` and derives `loading` during render when the key does not match. `retry` is wrapped in `useCallback`. Student's reason: "линтер запретил синхронный setState в эффекте (set-state-in-effect)."
- **Concepts explained:** —
- **Why the rule exists (student):** with the old plan, the first render with `page = 3` still holds page 2's data: "адрес и пагинация говорят «страница 3», а список показывает персонажей страницы 2." The effect runs after the DOM update, calls `setState({ status: 'loading' })`, and a second render shows the indicator. "Правило запрещает синхронный setState в эффекте, потому что он приводит к лишнему рендеру и кадру, в котором интерфейс показывает данные не того запроса; данные, которые можно вычислить из пропсов и состояния, посчитаем при рендере." With the key, the first render after the change already shows `loading`. Reading: react.dev → _You Might Not Need an Effect_ (adjusting / resetting state when a prop changes).
- **Going back to a loaded key (student):** on page 1 → 2 → 1 before page 2 answers, the hook shows page 1's old data instead of `loading` while a new request runs — "неожиданный побочный эффект, и он расходится с тем, что было в плане." Proposed fix: `setSettled(null)` in the effect cleanup.
- **Decision (student):** clear the cached result, show `loading` when returning to a loaded key. Options: keep showing the old data while refetching vs clear it. Criteria given: whether the old data matches the URL, renders per change, the cleanup also running on every change and on unmount, the lint rule, a test that pins the behavior. Reason: "можно было бы оставить, если бы это не приводило к тому, что если повторный запрос вернёт ошибку, нам придётся вместо закешированной страницы показать ошибку."
- **Cleanup `setSettled(null)` checked (student):** lint passes "потому что setSettled(null) стоит в функции очистки", but a page change now takes 3 renders instead of 2. Noted: lint passing does not mean the extra render is gone. The rule does not check cleanups.
- **Decision (student):** keep `setSettled(null)` in the cleanup and accept the extra render; the key is not changed. Option offered: make the key itself never repeat (a counter that only grows). Reason: "attempt нужен только для retry, растёт лишь по нажатию «Повторить», а не для истории запросов; за то, чтобы возврат к раннему запросу не показывал остатки, отвечает сброс результата в cleanup" — each part keeps one job.
- **Test for page 1 → 2 → 1 (student):** "shows loading when going back to a page whose data was shown before": page 1 succeeds, rerender to 2 (pending), rerender to 1, and the state is `{ status: 'loading' }`. Student checked that it fails without `setSettled(null)` in the cleanup, then restored it. Checked by me: tests 62/62, lint, format and `tsc --noEmit` clean.
- **Uncovered `throw error` (student):** A — leave it without a test. Options: A) no test, B) a test with a plain `Error` that checks the hook stays in `loading` and the error is not swallowed. Criteria: what B would really prove, how Vitest treats an unhandled rejection, cost vs value. Reading: Vitest docs → unhandled errors; Node `unhandledRejection`. Reason: "тест B упирался бы в необработанное отклонение промиса, которое Vitest засчитывает как падение всего прогона, поэтому его пришлось бы перехватывать, и это хрупкий код ради одной строки throw error."
- **TODO:** Wire `usePage` + `useCharacters` into `CharactersPage` (render each state with an exhaustive `switch`, "Повторить" → `retry`).

## 2026-12-18 — Error text for `CharactersPage` (`describeError`)

- **Did:** Decision only, no code yet. The hook (`useCharacters`, `requestKey`, `CharactersState`) was committed by the student before this step.
- **Options considered:** Where the error text is chosen: in the hook, in the page, or in a separate function; the `not-found` text depends on context that the hook does not keep (`kind` only).
- **Decision & justification:** A separate function called by the page: `describeError(kind, page)` returns `{ message, action }`, with `action` one of `'retry' | 'first-page' | 'none'`. 404 at page 1 → "Nothing found for this search." with no action; 404 at page > 1 → "Nothing found on this page." with a link to the first page; the other kinds → "Retry". This closes the open TODO on the "search found nothing" wording. The texts are now in English, like the rest of the UI (`Characters`, `About`, `Character details`); the earlier Russian wording was for planning.
- **Concepts explained:** —
- **TODO:** Done in the next entry.

## 2026-12-18 — `describeError` with unit tests

- **Did:** Student wrote `src/utils/describeError.ts` (`switch` on `kind`, `not-found` split by `page === 1`, `default: return kind satisfies never`), `ErrorAction` / `ErrorView` in `src/types/error.ts`, and `src/utils/describeError.test.ts` (8 tests: both `not-found` cases, a table for the three retry kinds with their messages, and a table checking those three do not depend on `page`). English messages: "The server could not handle the request, please try again later.", "No internet connection. Check it and try again.", "Could not process the server response." Checked by me: tests 70/70, lint, format and `tsc --noEmit` clean.
- **Options considered:** — (implements the "Error text for `CharactersPage`" entry)
- **Decision & justification:** Follows that entry.
- **Concepts explained:** `kind satisfies never` checks exhaustiveness and also types the `return` as `never`, so no unreachable `throw` is needed. Noted: at page 1 with an empty search the text says "for this search"; the API does not return 404 for page 1 without a search, so this case is not expected.
- **First-page link (student):** a small `withPage(params, page)` that returns a new `URLSearchParams`: sets `page` (replacing an existing one) and keeps the other params. `usePage` will reuse it: `setSearchParams((prev) => withPage(prev, page), { replace: true })`, so the "keep other params" rule lives in one place.
- **Where list links lead (student):** B — every navigation inside the list (first-page link, pagination, search change) goes to `/characters?…` and closes the details. Options: A) same pathname, only the query changes, details stay open; B) `/characters?…`, details close. Criteria: whether the open item still belongs to the new list, what a `to={{ search }}` link without a pathname resolves to, consistency with pagination links. Reading: `docs/router.md` → _API Reference_, `Link`. Reason: "выбранный элемент относился к прежней странице и результатам, так что оставлять его открытым после смены списка странно."
- **Concepts explained:** `usePage`'s own correction (`?page=02` → `?page=2` on `/characters/42`) is not list navigation: `setSearchParams` keeps the pathname, so the details stay open there.
- **TODO:** Done in the next entry.

## 2026-12-18 — `withPage` and the `usePage` refactor

- **Did:** Student wrote `src/utils/withPage.ts` (copies the params, `set('page', …)`, returns the copy) with 3 tests (adds `page` next to `search`, replaces an existing `page`, does not change the original). `usePage` now calls `setSearchParams((prev) => withPage(prev, page), { replace: true })`. The `usePage` tests were not changed and still pass. Checked by me: tests 73/73, lint, format and `tsc --noEmit` clean.
- **Options considered:** — (implements the "First-page link" note in the `describeError` entry)
- **Decision & justification:** Follows that entry.
- **Concepts explained:** A refactor checked by unchanged tests: the old `usePage` tests already describe the "keep other params" behavior, so they prove the refactor kept it.
- **Page test plan (student):** `MemoryRouter` with `initialEntries`; check the link's `href` via `getByRole('link')`. `useCharacters` is mocked, `usePage` stays real — "нам важно проверять, как страница нормализует page из URL." Param order: `withPage` keeps `page` where it was, so `?search=rick&page=5` gives `?search=rick&page=1`; "порядок на смысл не влияет, но тест должен ожидать тот порядок, который следует из стартового URL."
- **How the page test renders (student):** inside the same route tree as the app. Options: the page alone in `MemoryRouter` vs inside `<Routes>`. Criteria: what `<Outlet />` shows, what relative links resolve against, closeness to the real app. Reading: `docs/router.md` → _API Reference_ (`Routes`, `Outlet`, relative links). Reason (student): without `<Routes>`, `<Outlet />` renders `null`, and a relative `to="42"` has no route to resolve against and becomes `/42`; inside a `/characters` route it becomes `/characters/42`. "Ближе к реальному приложению — страница внутри того же дерева маршрутов."
- **TODO:** Done in the next entry.

## 2026-12-18 — `CharactersPage` wired to the data (review in progress)

- **Did:** Student wired `usePage` + `useCharacters` into `CharactersPage`: `<output>Loading…</output>`, a list of `Link`s to `:id` (relative path, current query kept), and a new `ErrorMessage` component (`role="alert"`, `describeError`, a Retry button, a "Go to the first page" link to `/characters` built with `withPage`). Tests: `CharactersPage.test.tsx` (8 tests, `useCharacters` mocked, real `usePage`, page inside `<Routes>`), plus an integration test in `App.test.tsx` that mocks `fetchCharacters` and uses the real `App` route tree: from `/characters/42?page=5&search=rick`, the link leads to `/characters?page=1&search=rick` and the details close. That test answers the concern about the copied route tree drifting from `App`. Checked by me: tests 81/81, coverage 97.77%, lint, format and `tsc --noEmit` clean.
- **Options considered:** — (implements the `describeError`, list-navigation and page-test entries)
- **Decision & justification:** Follows those entries.
- **Concepts explained:** Review notes: (1) `useCharacters(page, '')` ignores `?search=` while the links keep it, so with `?search=rick` the list is unfiltered and does not match the URL (TASK Feature 5); (2) `ErrorMessage` uses `action === …` checks instead of the planned exhaustive `switch` with `never`, so a new action would compile and render nothing; (3) the page test for the first-page link does not check that the details close (only the `App` test does).
- **Note 1 (student):** `''` is a deliberate stub until Feature 5. Until then, opening `?search=rick` shows the full, unfiltered list while the URL has `search=rick`, and the page's links keep that param. **Deferred by student** — revisit with Feature 5 (search).
- **Note 2 (student):** rewritten. `ErrorMessage` now has a `renderAction` function: a `switch` on `action` (`'retry'` → button, `'first-page'` → link, `'none'` → `null`, `default: return action satisfies never`); `withPage(searchParams, 1)` is computed in the component. Checked by me: tests 81/81, lint, format and `tsc --noEmit` clean. Reason (student): with the old `&&` checks, a new action "скомпилировался бы, а на экране для нового действия не появилось бы ни кнопки, ни ссылки" — nothing would signal it; the `never` check breaks the build instead.
- **TODO:** Note 3 (optional): the page test for the first-page link could also check that the details close; the `App` test already covers it.

## 2026-12-18 — Pagination controls (Feature 3)

- **Did:** Decision only, no code yet.
- **Options considered:** A) `<Link>` with a ready address built by `withPage`; B) `<button>` that calls `navigate` / `setSearchParams` on click. Criteria: open in a new tab / copy the link, what a screen reader announces, fit with the "list navigation goes to `/characters?…` and closes the details" rule, how to test it. Reading: `docs/router.md` → _API Reference_ (`Link`, `useNavigate`); MDN `<a>` vs `<button>` accessibility.
- **Decision & justification:** A — "у элемента есть настоящий href, доступны «открыть в новой вкладке», «копировать адрес»"; a screen reader says "link, page 3", which is honest because the URL changes. Address: `{ pathname: '/characters', search: withPage(searchParams, n).toString() }`, the same rule as "Go to the first page". Total pages from `info.pages` in the success response; current page marked with `aria-current="page"`; first/last edges with `aria-disabled`. Tests: `href` without clicking (`/characters?page=3&search=rick`) plus one click that checks the navigation and that the details close.
- **Concepts explained:** `aria-disabled` only announces the state. A `<Link>` with `aria-disabled` still has an `href` and still navigates on click or Enter, so a disabled edge needs no `href` at all (e.g. plain text instead of a link).
- **TODO:** Done in the next entry.

## 2026-12-18 — `Pagination` and `CharacterList` (Feature 3)

- **Did:** Student wrote `src/components/Pagination/Pagination.tsx`: `<nav aria-label="Pagination">` with Previous / "Page N of M" / Next. A `Step` renders a `<Link>` to `/characters` with `withPage`, or a `<span aria-disabled="true">` without `href` at the edges. The list moved into `src/components/CharacterList/CharacterList.tsx`. `CharactersPage` shows the list and pagination only on `success` (`totalPages` from `info.pages`). Tests: `Pagination.test.tsx` (5: text, both `href`s keeping `search`, a Next click that goes to page 3 and closes the details, both edges without a link) and 2 new page tests (page from the URL + total from the data; hidden while loading). Checked by me: tests 88/88, coverage 97.05%, lint, format and `tsc --noEmit` clean.
- **Options considered:** — (implements the "Pagination controls" entry)
- **Decision & justification:** Follows that entry. Changed in code: Previous/Next with a "Page N of M" text instead of numbered page links, so `aria-current="page"` has no element to go on.
- **Concepts explained:** Review notes: `aria-disabled` on a plain `<span>` (no role) is not announced by screen readers; it only has meaning on an element with an interactive role (e.g. `role="link"`). The edges themselves are handled correctly: no `href`, so nothing can navigate.
- **TODO:** Optional: the `aria-disabled` note. Next: Feature 4 (details view).

## 2026-12-18 — `CharacterCard`

- **Did:** Student wrote `src/components/CharacterCard/CharacterCard.tsx`: the whole card is one `<Link>` to the relative `:id` with the current query; image with `alt=""`, fixed `width`/`height` and `loading="lazy"`; `<h3>` name and a "status · species" line. The link is named by the name (`aria-labelledby`) and described by the info line (`aria-describedby`) via `useId`. `CharacterList` now renders a card per item. Tests: `CharacterCard.test.tsx` (3: a click anywhere on the card opens `/characters/7?page=2&search=rick`, accessible name and description, the image is decorative so the name is not read twice). Existing page tests still find the link by the name. Checked by me: tests 91/91, lint, format and `tsc --noEmit` clean.
- **Options considered:** — (presentation of a list item, no gated choice)
- **Decision & justification:** Student's own layout. Decorative image: "so the name is not read twice" (from the test name).
- **Concepts explained:** —
- **TODO:** Commit pagination + card. Next: Feature 4 (details view).

## 2026-12-18 — End of session: open decisions

- **Did:** Session closed. Done today: `fetchCharacters` + `ApiError`, `useCharacters`, `describeError`, `withPage`, `ErrorMessage`, `Pagination`, `CharacterList`, `CharacterCard`, all wired into `CharactersPage` and committed by the student. Feature 3 (pagination) is complete.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Feature 4 (details view: `useCharacter(id)` on the same layout, loading indicator, close control). Search (Feature 5): the `useCharacters(page, '')` stub is Deferred by student until then. E2E scope and structure (Playwright) — Unresolved (not student's call), not asked yet. Testing strategy: the unit/RTL layers and network mocking are decided (API function with mocked `fetch`, hooks with a mocked API function, page with a mocked hook, one `App` integration test); the E2E split is still Unresolved (not student's call).

## 2026-12-19 — Details close control (Feature 4)

- **Did:** Decision only, no code yet.
- **Options considered:** A) a `<Link>` to `/characters?…` with the current query; B) a button calling `navigate(-1)`. Criteria: opening `/characters/42?page=3` from a bookmark with no history (or another site before it), what the user sees after paging before opening the details, what the browser Back button does next, how to test it. Reading: `docs/router.md` → _API Reference_ (`Link`, `useNavigate`).
- **Decision & justification:** A — "она всегда ведёт на список той же страницы (даже при открытии из закладки без истории), «Назад» в браузере предсказуемо возвращает на открытую деталь, а проверяется она просто: по href и одним кликом без настройки истории."
- **Concepts explained:** —
- **TODO:** Invalid `:id` handling — see the next entry.

## 2026-12-19 — Invalid `:id` in the details (Feature 4)

- **Did:** Decision only, no code yet.
- **Options considered:** A) an error message inside the details panel, the list keeps working; B) the app-wide 404 page; C) silently close the details (`replace` to `/characters?…`). Criteria: what is known before vs after the request (does `abc` need a request at all), what a person opening someone's broken link understands, whether the screen matches the URL, what can be reused (`parsePage`-like check, `ApiError`, `describeError`).
- **Decision & justification:** A for both cases — `abc` / `0` are rejected from the URL with no request; `99999` is known only after the API's 404. Both show "Character not found." in the details panel without closing it — "список рядом работает, человек понимает, что именно не нашлось, экран совпадает с URL." Planned pieces: `parseId`, `ApiError('not-found')`, `describeDetailsError`.
- **Concepts explained:** `parseId` and `describeDetailsError` are new; they follow the existing `parsePage` and `describeError`.
- **TODO:** Student writes the details layer (API function for one character, `parseId`, `useCharacter`, `describeDetailsError`, `CharacterDetails` with the close link) with tests.

## 2026-12-19 — Details layer + shared `useRequest` (Feature 4)

- **Did:** Student wrote `fetchCharacter(id, signal)` (shared `requestJson` with a body guard, plus `isCharacterProfile`), `CharacterProfile`, `parseId` (strict `^[1-9]\d*$`, safe integer), `describeDetailsError` (`not-found` → "Character not found.", the other kinds reuse the list texts), `CharacterInfo`, and `CharacterDetails` (`<aside aria-label>`, Close `<Link>` to `/characters` with the current query, loading / success / error states). Loading moved into a generic `useRequest(key, load)`. `useCharacters` and `useCharacter` are thin wrappers over it. `attempt` is now its own field next to `key`, so `requestKey` lost its third argument. `RequestState<T>` is shared, and `ErrorMessage` now takes a ready `view`. Review: an invalid id first showed one "Loading…" frame (an async `Promise.reject` in the hook). The student fixed it: `parseId` → `null` renders "Character not found." directly, and the hook lives in a child `CharacterBody` so it is never called conditionally. Checks: 125/125 tests, lint, format and `tsc` clean, coverage about 96% (only the planned rethrow line is uncovered).
- **Options considered:** Student's own refactor (no options presented by the coach). The point checked was how `load` reaches the effect: as an effect dependency, or through `useEffectEvent`.
- **Decision & justification:** `useEffectEvent(load)` — "load — стрелочная функция, которую useCharacters и useCharacter создают заново на каждом рендере; в зависимостях эффект перезапускался бы на каждом рендере, отменял бы текущий запрос и слал новый — бесконечный цикл. useEffectEvent даёт всегда свежую load, но не делает её зависимостью, поэтому эффект перезапускается только при смене key или attempt."
- **Concepts explained:** Why an async rejection still costs one loading render. Why `isRecord` after `isCharacter` only matters to TypeScript.
- **TODO:** Student commits Feature 4. Next: Feature 5 (search, replaces the `''` stub). Still open: E2E scope/structure and the E2E part of testing strategy — Unresolved (not student's call), not asked yet.

## 2026-12-19 — End of session: open decisions

- **Did:** Session closed. Done today: Feature 4 (details view: `fetchCharacter`, `parseId`, `useRequest` / `useCharacter`, `describeDetailsError`, `CharacterInfo`, `CharacterDetails` with the Close link), committed by the student.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Feature 5 (search): when the query reaches the URL, and changing search resets the page to 1. The `useCharacters(page, '')` stub is Deferred by student until then. E2E scope and structure (Playwright) — Unresolved (not student's call), not asked yet. E2E part of testing strategy — Unresolved (not student's call).

## 2026-12-20 — When the search reaches the URL (Feature 5)

- **Did:** Decision only, no code yet.
- **Options considered:** A) on form submit (Enter / "Search" button); B) on every keystroke; C) while typing, debounced. Criteria: API requests while typing (each new key aborts the previous request in `useRequest`), history entries and what Back does (`push` vs `replace`), what the field shows when the URL changes from outside (Back, a shared `?search=` link): is the URL value enough or is a local draft needed, testability (fake timers). Reading: `docs/router.md` → _Hooks_ (`useSearchParams`, `setSearchParams` and its `replace` option).
- **Decision & justification:** A — "набор "rick" даёт один запрос вместо четырёх (B) или одного с задержкой (C), в историю попадает одна запись push по Enter, а при B и C пришлось бы использовать replace; поле хранит локальный черновик и синхронизируется с URL при «Назад» или внешней ссылке так же, как при C (при B черновик не нужен); тесты обходятся без фейковых таймеров, которые нужны для C."
- **Concepts explained:** —
- **TODO:** How the draft follows the URL after Back / an external link (next decision). Submit target: the list (`/characters?…`, details close, page 1) per the earlier list-navigation decision (B).

## 2026-12-20 — Search draft follows the URL (Feature 5)

- **Did:** Decision only, no code yet.
- **Options considered:** A) uncontrolled input with `defaultValue`, form remounted via `key={search}`; B) controlled input with a `draft` state, adjusted during render when the URL `search` differs from the remembered one; C) controlled input + `useEffect(() => setDraft(search))`. Criteria: renders and any frame with the old value, amount of code/state, what a remount loses (focus), how to test "Back → the field shows the previous search". Reading: React docs "You Might Not Need an Effect" (_Resetting all state when a prop changes_, _Adjusting some state when a prop changes_), `docs/router.md` → `useSearchParams`.
- **Decision & justification:** B — "поле остаётся управляемым, а фокус не теряется. React сразу перерисовывает компонент до коммита: лишний рендер есть, но старое значение на экран не попадает. Если search из URL отличается от запомненного, прямо во время рендера обновляем и запомненное значение, и draft, так что после «Назад» поле сразу показывает новое значение без лишнего кадра и без потери фокуса."
- **Concepts explained:** —
- **TODO:** Student writes the search form and replaces the `useCharacters(page, '')` stub, with tests.

## 2026-12-20 — Search form (Feature 5)

- **Did:** Student wrote `parseSearch` (null → `''`, trim), `useSearch` (search from the URL), `withSearch` (page reset to 1, `search` set or removed when empty, input params untouched), and `SearchForm` (a `<search>` landmark, controlled `draft` adjusted during render via `prevSearch`, submit → `navigate` to `/characters?…`). Wired into `CharactersPage`, which replaces the `useCharacters(page, '')` stub. Tests: unit tests for `parseSearch`/`withSearch`; `SearchForm` in a harness with a Back button (URL changes only on submit, trim, empty search removes the param, the same search does not navigate, Back brings back the old value in the field); `CharactersPage` passes the normalized search; `App` tests the API call with the URL search and that a search from the details goes to page 1 and closes them. Checks: 147/147 tests, lint, format and `tsc` clean, coverage about 97%. All new files are fully covered. The only uncovered lines are the planned `satisfies never` / rethrow branches.
- **Options considered:** Edge cases the student settled while writing: trim and empty search, a repeated submit of the same text, resetting to page 1.
- **Decision & justification:** Student's choices: trim, both in the URL and in the field. An empty search removes `search` from the URL. Submitting the same (trimmed) search does not navigate, so no duplicate history entry. Any new search goes to page 1 and closes the details (follows the earlier list-navigation decision B).
- **Concepts explained:** —
- **TODO:** Commit Feature 5. Next: About (Feature 6), 404 (Feature 7). E2E scope and structure (Playwright) — Unresolved (not student's call), not asked yet.

## 2026-12-20 — Canonical `search` in the URL (Feature 5)

- **Did:** Student made `useSearch` fix the URL the same way `usePage` does: `?search=%20rick%20` → `?search=rick` and an empty `search=` is removed, via `setSearchParams(…, { replace: true })` in an effect guarded by `shouldReplace`, keeping the pathname and the other params. `withSearch` no longer resets the page. `SearchForm` composes `withPage(withSearch(…), DEFAULT_PAGE)` on submit. New `useSearch.test.tsx` (canonical URL untouched, trim keeps `page`, empty search removed, `replace` checked by Back → `/start`). `App` test for a messy URL fixing both page and search. Checks: 154/154 tests, lint, format and `tsc` clean.
- **Options considered:** Raised in review: the URL with spaces was not canonicalized, unlike `page`.
- **Decision & justification:** Student's choice: canonicalize `search` like `page`, so the address bar matches what is sent to the API. Moving the page reset out of `withSearch` keeps the URL fix from losing the current page.
- **Concepts explained:** `setSearchParams(fn)` passes the hook's `searchParams` from that render into `fn`, not the latest URL. When `usePage` and `useSearch` both fix a URL in one commit (`?page=02&search=%20rick`), the second navigation is built from the old params and overwrites the first. The next render repairs the rest. The result is right and all steps are `replace`, but it takes an extra round.
- **TODO:** Commit Feature 5. Next: About (Feature 6), 404 (Feature 7), E2E scope and structure — Unresolved (not student's call), not asked yet.

## 2026-12-20 — About page (Feature 6)

- **Did:** Student filled `About`: a short app description, an author link (GitHub), and a link to the RS School React course. Both are external links with `target="_blank" rel="noreferrer"`, and their URLs live in `src/constants/links.ts`. New `App` test: open About from the header navigation and go back to the list through the "Characters" link. Checks: 155/155 tests, lint, format and `tsc` clean.
- **Options considered:** — (no design fork; the page content follows the task).
- **Decision & justification:** Student's own layout and text.
- **Concepts explained:** —
- **TODO:** Review nits (optional): no test checks the course link's `href`, a lone "." after the course link, and nothing tells the user that a link opens a new tab. Commit Feature 6. Next: 404 (Feature 7), then the E2E scope and structure — Unresolved (not student's call), not asked yet.

## 2026-12-20 — End of session: open decisions

- **Did:** Session closed. Done today: Feature 5 (search: submit-only, draft synced to the URL during render, canonical `search` in the URL, page reset on a new search) and Feature 6 (About). Both committed by the student.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Optional About nits (course link `href` test, stray "." after the course link, new-tab hint). Next: 404 (Feature 7). E2E scope and structure (Playwright) — Unresolved (not student's call), not asked yet. E2E part of testing strategy — Unresolved (not student's call).

## 2026-12-21 — Where the 404 page lives (Feature 7)

- **Did:** Decision only, no code yet.
- **Options considered:** A) the `*` route inside `Layout`, so the header navigation stays visible; B) a standalone page outside `Layout`, with only the message and a link. Criteria: how someone arriving from a broken link knows where they are and where to go, whether a separate "back" link is still needed when the nav is visible (the task requires one), visual consistency with the other pages, how unit and E2E tests find the page. Reading: `docs/router.md` → _Routing_ (nested / layout routes, `path="*"`).
- **Decision & justification:** A — "человек по битой ссылке видит знакомую шапку и сразу понимает, что он всё ещё в приложении; ссылка в тексте сообщения очевиднее пункта в шапке, который выглядит как обычное меню, а не выход из ошибки; страница выглядит как About и Characters; в тестах — заголовок 404 и ссылка внутри main." Back link → `/characters?page=1`, "как пункт Characters в шапке, без лишних редиректов".
- **Concepts explained:** —
- **TODO:** Student writes `NotFound` (clear message + link) with tests.

## 2026-12-21 — 404 page (Feature 7)

- **Did:** Student wrote `NotFound`: an "404" heading, "This page does not exist.", and a `<Link>` "Back to the characters" to `/characters?page=1`, inside `Layout`. Tests: a `NotFound` unit test (text and link `href`). In `App`, a `it.each` for `/nope`, `/characters/42/extra` and `/about/x` (404 shown with the header nav still visible), and a click from `/nope?page=7&search=rick` that lands on page 1 of the list with no search. Checks: 162/162 tests, lint, format and `tsc` clean.
- **Options considered:** See the previous entry.
- **Decision & justification:** Follows the logged decision A (inside `Layout`, back link to `/characters?page=1`).
- **Concepts explained:** —
- **TODO:** Done in review: `/characters?page=1` is now one constant `CHARACTERS_FIRST_PAGE` (in `constants/page.ts`, built from `DEFAULT_PAGE`), used by `App`, `Header` and `NotFound`, while the tests keep the literal URL. Optional nit: a heading of just "404" says little on its own. Commit Feature 7. Next: E2E scope and structure (Playwright) — not asked yet.

## 2026-12-21 — E2E data source (Feature 9)

- **Did:** Decision only, no code yet.
- **Options considered:** A) the real Rick & Morty API; B) network replaced via `page.route` with JSON fixtures; C) real API for the main journeys plus `page.route` only for errors. Criteria: stability (a red e2e job silently skips the deploy), what E2E should prove when unit tests already mock the network, concrete expectations, cost of fixtures, speed. Reading: `docs/README.md` → Playwright; Playwright docs _Mock APIs_ (`page.route`, `route.fulfill`) and _Network_.
- **Decision & justification:** B, with minimal fixtures — "при A зелёный CI зависит от чужого сервера, и красный e2e-джоб молча пропустит деплой; при B прогон определяется только нашим кодом. E2E отвечает на вопрос «работает ли собранное приложение в настоящем браузере»: роутинг, URL и история, которых нет в jsdom. Только при B можно писать «на странице 2 первым идёт X» и «поиск rick даёт ровно N». Одна функция-хелпер на `page.route('**/api/character**', …)` по `page` и `name` с 2–3 фикстурами, 404 — ответ с кодом 404, `/api/character/:id` — персонаж из тех же фикстур; без сети прогон занимает секунды." Scope: four tests, one per task journey (pagination with Next → `?page=2` and Back; open a card → `/characters/:id`, Close keeps `page`; search + Enter → `?page=1&search=…` with a filtered list; `/nope` → 404 and its link to the list).
- **Concepts explained:** Local E2E runs the preview at base `/`, so it does not exercise the Pages sub-path `basename` or the Pages `404.html` fallback. `vite preview` serves `index.html` for unknown paths by itself. The glob `**/api/character**` also matches the API's avatar image URLs (`/api/character/avatar/…`) if fixtures use them.
- **TODO:** Spec structure (page object vs inline locators) — next decision.

## 2026-12-21 — E2E spec structure (Feature 9)

- **Did:** Decision only, no code yet.
- **Options considered:** A) page object (a class or functions with `goto` / `nextPage` / `openCard` / `search` / `closeDetails` and the locators inside); B) inline locators in each test, sharing only the network helper; C) inline plus small helpers for repeated actions. Criteria: how many tests and how many repeated actions, readability of one file, cost when a label changes, whether `expect` lives in the helper or in the test. Reading: Playwright docs _Page object models_ and _Locators_ (`getByRole`).
- **Decision & justification:** B — "тестов четыре, повторяющихся действий почти нет, у каждого свой сценарий; с inline сразу видно, что проверяет тест, спеки читаются сверху вниз как сценарий. Цена — если подпись кнопки поменяется, придётся править в нескольких местах. Все expect остаются в тестах."
- **Concepts explained:** —
- **TODO:** Student writes the network helper and the four specs in `e2e/` and decides what happens to `e2e/example.spec.ts`. With this, the testing strategy is settled for both layers: unit/RTL with a mocked network for logic and components, E2E in a real browser on the built app with `page.route` fixtures for the four journeys.

## 2026-12-21 — E2E specs (Feature 9)

- **Did:** Student wrote `e2e/mockApi.ts`: four character fixtures, `PAGE_SIZE = 2`, one route for `/api/character[/:id][?…]` that filters by `name` and slices by `page`, and a separate route that answers avatar URLs with a 1×1 SVG (this settles the overlap with the image URLs). Also `e2e/catalog.spec.ts`, with `mockApi` in `beforeEach` and four inline-locator tests: `/` → page 1, Next → `?page=2` with another list, Back returns; a card opens `/characters/3?page=2` with the details beside the list, Close returns to `?page=2`; search + Enter from page 2 → `?page=1&search=rick` with a filtered list; `/nope` → 404, its link → the list. Removed `e2e/example.spec.ts`. Checks: `pnpm e2e` 4/4 passed headless on the built app (3.6 s), lint and format clean, the e2e files type-check.
- **Options considered:** See the two previous entries.
- **Decision & justification:** Follows the logged decisions (B: `page.route` fixtures; B: inline locators).
- **Concepts explained:** The project `tsconfig.json` does not include `e2e/`, and Playwright strips types without checking them, so `pnpm build`'s `tsc` never sees the specs.
- **TODO:** Mock vs the real API: an unknown id returns `200` with an empty body (the app shows "Could not process the server response"), and an empty search or an out-of-range page returns `200` with `results: []`, where the real API answers 404. None of the four journeys hits these today, but it does not match the planned "404 is a 404 response". Commit Feature 9.

## 2026-12-21 — E2E mock matches the API's 404s (Feature 9)

- **Did:** Student fixed `mockApi`: an unknown id answers `404`, and a page outside `1…pages` answers `404`. That case also covers an empty search, because `pages` is 0 then. This matches the real API and the planned "404 is a 404 response". `pnpm e2e` 4/4 passed again (3.9 s), and lint and format are clean.
- **Options considered:** Raised in review (mock vs real API).
- **Decision & justification:** Student's fix, following the earlier E2E data-source decision.
- **Concepts explained:** —
- **TODO:** `e2e/` stays outside the project `tsc` (not changed, optional). Commit Feature 9.

## 2026-12-21 — Final check against the task

- **Did:** Checked the whole task. Unit tests 162/162, coverage 97.1% statements / 95.1% branches / 98.2% functions / 97.0% lines (thresholds 80/50/50/80). `pnpm e2e` 4/4 headless on the built app. Lint, format, `tsc` and `pnpm build` clean. Penalty scan: no `any`, no `ts-ignore`, no class components, no component libraries, no navigation around the router. The only `document.querySelector` is the `#root` lookup in `main.tsx`. Features 1–9 all implemented. Also reviewed the student's last commit (side-by-side layout via `CharactersPage.module.css`, flex with wrap), plus an E2E check that the details panel sits to the right of the list item (`boundingBox`).
- **Options considered:** —
- **Decision & justification:** — (reconciliation). All decision points have a logged student decision: router, router mode, URL schema, testing strategy (unit/RTL with a mocked network + E2E with `page.route`), E2E scope and structure. The `''` search stub, Deferred earlier, was replaced in Feature 5.
- **Concepts explained:** The layout wraps on narrow screens (`flex-wrap`), so the "beside" E2E check holds for the Desktop Chrome viewport and not for every width.
- **TODO:** Push the branch (39 commits ahead of `origin`; the last CI run is from 2026-12-17). Wait for green CI (unit + e2e), which triggers the Pages deploy, then check the live site (sub-path `basename`, a direct visit to `/characters/1?page=1`, reload, 404). Open the PR into `routing` (not `main`) with the live link in the description.

## 2026-12-21 — PR opened, CI and deploy checked

- **Did:** Student pushed the branch and opened PR #2 `routing_ksart-it` → `routing` (not `main`), with the live link https://ksart-it.github.io/rs-react-2026/routing/ and a self-check against the task in the description. CI is green (`check` + `e2e`), and the Pages deploy that follows it succeeded. Live site: `/`, a direct `/characters/1?page=1` and `/nope` all serve the built app with assets under `/rs-react-2026/routing/`.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** GitHub Pages serves the `404.html` fallback with HTTP status 404 for nested URLs. The browser still runs the app and the router shows the right page; only the HTTP status differs from a real server's 200.
- **TODO:** Commit this entry. Optional: click through the live site in a browser once (details, reload, 404).
