# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Kickoff: task overview & theory plan

- **Did:** Reviewed `docs/TASK.md` (features 1–8, points, decision points). Student chose to study theory before planning components. No code written.
- **Options considered:** Where to start — sketch component plan / study theory first / verify project setup / explore the weather API.
- **Decision & justification:** Student chose to start with theory (`docs/hooks.md`: useState → useReducer → useEffect → custom hooks).
- **Concepts explained:** Task scope and the three decision points (useState vs useReducer, custom-hook boundary, test strategy).
- **TODO:** Read the hooks docs; explain back key concepts; then sketch the component/state plan.

## 2026-12-08 — Theory check: useState & useReducer

- **Did:** Student read the `useState` / `useReducer` docs and explained the concepts back. No code written.
- **Options considered:** — (comprehension check, not a decision point)
- **Decision & justification:** — (no decision this step)
- **Concepts explained:** Student's own words: state is treated as immutable; React compares by reference (`Object.is`), so `push` + `setState(sameArray)` causes no re-render and the item shows up "by surprise" on a later render. A reducer is `(state, action) => newState`; it is pure, so it can be tested without React or the DOM. Coach added: mutation also changes the previous state snapshot.
- **TODO:** Read `useEffect` (cleanup, race conditions when fetching); then the custom hooks page.

## 2026-12-08 — Theory check: useEffect & cleanup

- **Did:** Student read the `useEffect` docs (fetching data, cleanup) and explained the concepts back. No code written.
- **Options considered:** — (comprehension check, not a decision point)
- **Decision & justification:** — (no decision this step)
- **Concepts explained:** Student's own words: when a stale response arrives late it is a race condition ("Paris" shown with Moscow's data), so requests and timers must be cleaned up or cancelled. An `ignore` flag only discards the result and the request still completes, while `AbortController` actually cancels the request. Cleanup runs before the effect re-runs (deps changed) and on unmount. Coach added: in dev, StrictMode runs mount → cleanup → mount, so missing cleanup shows up as duplicate requests. An aborted `fetch` rejects with `AbortError`, which should not be shown to the user as an error.
- **TODO:** Read the custom hooks page; then sketch the component/state plan.

## 2026-12-08 — Theory check: custom hooks

- **Did:** Student read "Reusing Logic with Custom Hooks" and explained the concepts back. Theory block complete. No code written.
- **Options considered:** — (comprehension check, not a decision point)
- **Decision & justification:** — (no decision this step)
- **Concepts explained:** Student's own words: a custom hook calls other hooks, so it can hold state, subscribe to external systems and run effects tied to the component lifecycle. A utility function only maps input to output. The `use` prefix is a React convention that lets the linter apply the Rules of Hooks, and it helps readability. Each call creates its own state for the calling component, so state is not shared. Extract logic into a hook when state and effects pile up around it, when it is async, reused in several places, the component grows too big, or you want to test the logic separately from markup. Coach added: a hook shares _logic_, not _state_.
- **TODO:** Sketch the component/state plan; decision point: `useState` vs `useReducer` for saved locations.

## 2026-12-08 — Component/state plan & state tool for saved locations

- **Did:** Student drafted the architecture. Components: `WeatherPage`, `ErrorBoundary`, `CrashButton`, `SearchBar`, `SearchResult`, `WeatherCard`, `SavedLocations`, `SavedLocationItem`. State: query and units live as local `useState` in `SearchBar` and are lifted out on submit. `WeatherPage` holds search params `{ query, units, requestId }`. `useWeatherSearch` returns `{ status, data, error }` and runs the fetch (geocoding → forecast) in `useEffect`, calling `abort()` in cleanup. `useSavedLocations` combines `useReducer` with `useLocalStorage`. UI: "Loading…" with `role="status"`, Search disabled while loading, and errors with `role="alert"`. No code yet.
- **Options considered:** `useState` vs `useReducer` for the saved-locations collection. Criteria: how many places change the array; how to prevent impossible states (e.g. `success` without `weather`); how to test the update logic in isolation; how it combines with `useLocalStorage`. Reading: `docs/hooks.md` → Basic Hooks (`useState`), Advanced Hooks (`useReducer`).
- **Decision & justification:** `useReducer` (a pure reducer on top of `useLocalStorage`). In the student's words: five operations (add, remove, refetch start/success/failure) change the array in one place, status transitions stay under control, and the reducer is tested as a pure function without rendering.
- **Concepts explained:** —
- **TODO:** Open questions from review: what `requestId` is for; how reducer state syncs with `useLocalStorage`; what happens to a persisted `loading` status after reload; where the per-item refetch `useEffect` lives and how it cleans up on remove; `tempC` vs imperial units. Decisions still open: Error Boundary placement/fallback, test strategy, and a one-line justification for the custom-hook split (`useWeatherSearch`, `useSavedLocations`).

## 2026-12-08 — End of session: open decision points

- **Did:** Session ended at the student's request (tired). No code written. Reconciled open decision points.
- **Options considered:** `tempC` meaning given per-location `units`: (a) always Celsius and convert on display, or (b) value in the fetched units despite the field name. Criteria: the "fetch in the selected units" requirement, whether the field name misleads readers, where the conversion lives and how it is tested, what happens if `units` changes. Student rightly pointed out that the spec does not say `tempC` holds Celsius: that reading comes only from the field name.
- **Decision & justification:**
  - `tempC` interpretation: Deferred by student. Session ended; revisit next session, or ask the mentor or course chat.
  - Custom-hook split (`useWeatherSearch`, `useSavedLocations`): Deferred by student. Justification was asked; revisit next session.
  - Plan review questions 1–4 (`requestId`, reducer ↔ `useLocalStorage` sync, persisted `loading`, per-item refetch effect & cleanup): Deferred by student. Revisit before writing the reducer.
  - Error Boundary design: Unresolved (not student's call). Not reached this session.
  - Test strategy: Unresolved (not student's call). Not reached this session.
- **Concepts explained:** The spec is ambiguous here: Feature 3 asks to fetch "in the selected units", but Feature 4 names the field `tempC`.
- **TODO:** Next session: answer questions 1–4, decide on `tempC`, then write the reducer and its tests.

## 2026-12-09 — Temperature field: `tempC` → `temp` in fetched units

- **Did:** Resolved the deferred `tempC` question. No code written.
- **Options considered:** (a) keep `tempC` as always-Celsius and convert on display; (b) store the value in the fetched `units`. Criteria: the "fetch in the selected units" requirement, a misleading field name, where conversion lives and how it is tested, what happens when `units` changes. Reading: `docs/TASK.md` Features 3–4.
- **Decision & justification:** (b), renaming the field to `temp`: `weather?: { temp: number; code: number; fetchedAt: number }`. In the student's words: the shape is only an example, so store the temperature in the units it was requested in (`units`). Note: TASK.md calls the shape "fixed"; the student should confirm the rename with the mentor or course chat.
- **Concepts explained:** —
- **TODO:** Questions 1–4 from the plan review; justify the custom-hook split; then the reducer and its tests.

## 2026-12-09 — Plan review: data flow, refetch, units & custom-hook split

- **Did:** Student answered the deferred plan-review questions and closed the custom-hook-split decision. No code written.
- **Options considered:** Custom-hook boundary. Criteria: reusability, testability, whether the logic holds its own state and effects. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:**
  - `tempC` → `temp` rename: the student asked in the course chat; mentors confirmed the shape is an example and may be changed.
  - Refetch units: always the item's own `item.units`, not the current selector value. In the student's words: "it's a property of the location, chosen at search time; it changes only by searching again". `WeatherCard` receives `temp` and `units` as props and calls a pure `formatTemperature(temp, units)`.
  - Custom-hook split: in the student's words: "`useWeatherSearch` and `useSavedLocations` are two independent pieces of state that differ in almost every respect: one is a single temporary result (`status`, `data`, `error`, `units`), the other is a collection of cities".
- **Concepts explained:** Student's own words:
  1. `requestId`: deps are primitives `[query, units]`, so searching "Paris" again with the same units gives equal deps. The effect does not re-run, so there is no request and no loading, and Search does nothing.
  2. Source of truth: the reducer inside `useSavedLocations`. `useLocalStorage` holds only a copy. The flow is dispatch → reducer → commit → effect `setStored(items)` → `setItem`, one-way from reducer to storage.
  3. Persisted `loading`: `normalizeStored` turns `loading` into `idle` on read. The item shows the last saved `weather` and `fetchedAt`.
  4. Refetch effect: lives in `SavedLocationItem`, extracted into `useLocationRefetch(item, dispatch)` and tested separately. Remove drops the item, the component unmounts, cleanup calls `abort()`, and `fetch` rejects with `AbortError`.
     Coach added: storage → reducer still happens once, as the initial state on load.
- **TODO:** What triggers the refetch effect, and why do items not all refetch on mount? How is `AbortError` kept out of `dispatch`? Then: action list → reducer + tests (student writes, coach reviews). Still open: Error Boundary design, test strategy.

## 2026-12-09 — Refetch effect: abort handling & trigger

- **Did:** Follow-up questions on `useLocationRefetch`. No code written.
- **Options considered:** — (comprehension check, not a decision point)
- **Decision & justification:** — (no decision this step)
- **Concepts explained:** Student's own words: `catch` checks `signal.aborted` and does not dispatch, so the console stays clean. Even if a dispatch for a removed item did arrive, the reducer would return the same state because that `id` no longer exists. Coach clarified that the spec has no timed auto-refresh: refetch is manual. Feature 6 still requires the request itself to run in `useEffect`, not in the click handler.
- **TODO:** Student to work out how a Refetch click starts the effect (what is in the deps, what condition gates the request). Then the action list.

## 2026-12-09 — Refetch trigger worked out

- **Did:** Student designed how a Refresh click starts the per-item fetch. No code written.
- **Options considered:** — (comprehension check, not a decision point)
- **Decision & justification:** — (design follows from the logged `useReducer` decision)
- **Concepts explained:** Student's own words: the click calls `dispatch({ type: 'refetchStart', id })`. The reducer creates a new object for that item only, with `status: 'loading'`; that is the only field the click changes. The effect in `useLocationRefetch` runs the request behind the guard `if (status !== 'loading') return;`, so nothing fetches on mount after reload because `normalizeStored` turned `loading` into `idle`. Double click: the button is disabled while loading. A duplicate `refetchStart` for a loading item returns the same `state`, so React sees the same reference and does not re-render. Coach raised: success/failure changes `status` and triggers cleanup, so `abort()` runs on an already finished request.
- **TODO:** Exact deps of the refetch effect; action list (type, payload, status before → after); then the reducer + tests.
- **Update (same day):** Deps: student chose separate primitive fields over the whole `item`. In the student's words: "the whole `item` re-runs the effect on any change". Coach added: the reducer gives an item a new reference on every update, and while `loading`, a re-run means cleanup → `abort()` → a fresh request. Cleanup-after-success question still open.
- **Update (same day):** Cleanup after success: in the student's words, "not a problem, `abort` after `fetch` has finished does nothing". Coach added: this holds because `refetchSuccess` is dispatched only after both `fetch` and `response.json()` have finished.

## 2026-12-09 — Saved-locations reducer: action contract

- **Did:** Student designed the reducer's action contract. No code written.
- **Options considered:** Edge cases raised by the coach: the status of a newly added city, duplicate cities, and what happens to `weather`/`error` on each transition.
- **Decision & justification:** Student's contract:

  | type                     | payload                                                           | status                                                    | weather / error                                                                  |
  | ------------------------ | ----------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------- |
  | `add` (new)              | `{ location: { id, name, latitude, longitude, units, weather } }` | — → `success`                                             | weather from the search, no error, prepended                                     |
  | `add` (duplicate coords) | same                                                              | any → `success`                                           | keeps the old `id`; overwrites name/units/weather; drops error; moves to the top |
  | `remove`                 | `{ id }`                                                          | any → removed                                             | unknown `id` returns the same state                                              |
  | `refetchStart`           | `{ id }`                                                          | idle/success/error → `loading`; `loading` stays unchanged | weather kept, error cleared                                                      |
  | `refetchSuccess`         | `{ id, weather }`                                                 | `loading` → `success`; other statuses unchanged           | weather replaced, error cleared                                                  |
  | `refetchFailure`         | `{ id, error }`                                                   | `loading` → `error`; other statuses unchanged             | weather kept, error set                                                          |

  In the student's words: added as `success` because the search already fetched the weather and no second request is needed. Old weather stays on screen while loading and after an error: "stale data is more useful than an empty card", marked explicitly ("Updating…", or the error plus data as of `fetchedAt`). Error is cleared on `refetchStart` "so the previous attempt's message doesn't hang during the new one". Duplicate policy (overwrite vs ignore): justification asked.

- **Concepts explained:** Coach noted that `id` and `fetchedAt` are created outside the reducer and passed in the payload, which keeps the reducer pure.
- **TODO:** One-line reason for the duplicate policy; the interaction of `add` (duplicate) with an in-flight refetch; then the student writes the types, the reducer and its unit tests.

## 2026-12-09 — Duplicate detection key

- **Did:** Decided how `add` detects a duplicate city. No code written.
- **Options considered:** (a) exact `===` on coordinates; (b) rounding or an epsilon tolerance; (c) an identifier from the geocoding API (changes the `SavedLocation` shape). Criteria: whether coordinates are ever computed or only copied (a JSON round-trip is lossless), whether the API is stable across searches, the risk of merging distinct nearby places, readability in reducer tests. Reading: a live geocoding response (`/v1/search?name=Paris&count=3`).
- **Decision & justification:** (c), an API identifier. In the student's words: "coordinates may coincide". The student named `country_id`. Coach pointed out that `country_id` identifies the country, not the place: every French city shares it, so Paris and Lyon would collide. The student should verify the right field in the response.
- **Concepts explained:** Floating-point imprecision comes from arithmetic, not from copying values. `JSON.stringify`/`parse` preserves `number` exactly.
- **TODO:** Confirm the identifier field; add it to `SavedLocation`; still owed: reason for the overwrite-on-duplicate policy, and the in-flight refetch vs duplicate `add` scenario.
- **Update (same day):** Student corrected the key to the place's own geocoding `id`. Open: how it relates to `SavedLocation.id` (use it as the id, or keep a separate local id plus a new field).
- **Update (same day):** Student said the stream of questions was too much without any code. Coach agreed and cut the open items to one that blocks the code (`id` vs geocoding `id`). The other two move into the reducer tests. Student moves to writing code.
- **Update (same day):** `SavedLocation.id` is the geocoding `id` (option a). In the student's words: "that makes finding a duplicate simpler". As a result, a duplicate `add` keeps the same `id` automatically, and the coach's table row "keeps the old `id`" is now redundant.
- **TODO:** Student writes the types, the reducer (exhaustive `switch`) and the first tests (`remove`, `refetchStart`); coach reviews.

## 2026-12-09 — Feature 1 audit: project setup

- **Did:** Coach audited the starter against Feature 1. Already in place: Vite `react-ts`, `strict` TypeScript, Oxlint (`no-explicit-any` as an error, `rules-of-hooks`, `exhaustive-deps`), Oxfmt, Husky pre-commit (harness check + `lint` + `format --check`) and pre-push (`test`), Vitest + RTL + `user-event` + jsdom, coverage thresholds of 80/50/50/80. `lint`, `format` and `test` pass. Coach ran `oxfmt` on `CHANGELOG.md` (its own formatting). No feature code changed.
- **Options considered:** Optional setup changes: (1) ban `@ts-ignore` through a lint rule vs rely on review; (2) pre-commit on the whole project vs only staged files (`lint-staged`), and check vs auto-fix; (3) MSW vs `vi.mock`/`fetch` stubs (part of the test-strategy decision); (4) deploy target and Vite `base` (later).
- **Decision & justification:**
  1. Enable `typescript/ban-ts-comment` as an error. In the student's words: "to be completely sure". Coach added the rule to `.oxlintrc.json` and checked it on a temporary file: `@ts-ignore` → lint error. `pnpm lint` stays clean.
  2. Keep the pre-commit hook as is. In the student's words: "the project is small".
     3–4. Deferred: they come back with the test-strategy and deploy steps.
- **Concepts explained:** With default options the rule still allows `@ts-expect-error` when it has a description. Unlike `@ts-ignore`, it fails if the next line has no error.
- **TODO:** Back to the types, the reducer and the first tests.
- **Update (same day):** Student committed the rule (`06ac751`).

## 2026-12-09 — Saved-locations reducer: first implementation (review)

- **Did:** Student wrote `src/types/weather.ts` (`Weather` with `temp`, `SavedLocation` with `id: string`, the action union, `NewSavedLocation` with required `weather`), `src/state/savedLocationsReducer.ts` (pure reducer; an `updateItem` helper with a guard that returns the same state; `withoutError`) and 12 tests for `remove` and `refetchStart` (`Object.freeze` to catch mutation, `toBe` checks on references, `it.each` over statuses). Coach review: lint, format and `tsc` are clean; 13/13 tests pass.
- **Options considered:** Review points: (1) the `default` branch only throws at runtime, so a missing `case` is not a compile error; (2) optionally make `SavedLocationsState` `readonly` so the type forbids mutation and the `as` cast in `makeState` goes away.
- **Decision & justification:** Pending: the student's call on (1) and (2).
- **Update (same day):** Student applied both: `default` now calls `assertNever(action)`, and `SavedLocationsState` is `readonly SavedLocation[]`, so the `as` cast is gone. `makeState` now deep-freezes, `weather` included. Student also removed the two "does not mutate" tests, since frozen fixtures make them redundant. Explain-back, in the student's words: "freezing throws a TypeError on any attempt to mutate, so the test fails on its own". Coach added: it throws only in strict mode, and ES modules (and so the test files) are always strict; in sloppy mode the write fails silently. Lint, format and `tsc` are clean; 11/11 tests pass.
- **Concepts explained:** Exhaustiveness check: `const unhandled: never = action` fails to compile when a union member has no `case`.
- **TODO:** Where the numeric geocoding `id` becomes a `string`; tests for `add` (new, duplicate, duplicate while `loading`), `refetchSuccess` and `refetchFailure`.

## 2026-12-09 — Reducer tests: add / refetchSuccess / refetchFailure (review)

- **Did:** Student added tests for `add` (new, duplicate with error, duplicate while `loading`), `refetchSuccess` and `refetchFailure` (a transition from `loading`, `it.each` guards over the other statuses, an unknown `id`). On their own initiative they added `units` to the `refetchSuccess` payload and a guard `item.units === action.units`, with a test. Coach review: lint, format and `tsc` are clean; 23/23 tests pass; coverage is 93.9% statements and 92.9% branches.
- **Options considered:** Review points: (1) `londonFromSearch` is spread from `london`, so it already carries `status: 'success'`. The `add` tests would still pass if the reducer stopped setting the status. A variable passed as an argument gets no excess-property check. (2) The units guard was asked for its justification: which scenario does it cover that the `status === 'loading'` guard plus abort-on-cleanup does not, and why does `refetchFailure` have no such guard?
- **Decision & justification:** Units guard: justification asked.
- **Concepts explained:** TypeScript checks excess properties only on fresh object literals, not on variables. A mutation check ("break the code, does a test go red?") tells you whether a test really covers a line.
- **TODO:** Fix the `add` fixture; answer the units-guard question; then the numeric→string `id` mapping and the next layer (`useLocalStorage` / `useSavedLocations`).
- **Update (same day):** (1) Fixture fixed: `londonFromSearch` now lists only the `NewSavedLocation` fields, so the `add` tests fail if the reducer stops setting `status`. 23/23 tests pass; lint and `tsc` are clean. (2) Units guard: justification in the student's words. Request A (metric) is in flight; the city is re-saved as imperial and Refetch starts request B (`loading` again). A arrives without being stopped by `abort()`. It passes `status === 'loading'` and writes a metric temperature into an imperial item, which then shows as °F. There is no guard in `refetchFailure` because "an error carries no temperature, so it cannot break the `temp` + `item.units` invariant". Coach raised a remaining edge: a stale failure from A can still turn B's `loading` into `error`, and then B's success is dropped by the status guard. A per-request token would cover both cases. The student's call.

## 2026-12-09 — Stale refetch responses: where they are cut off

- **Did:** Closed the stale-response question. The reducer is done; no code changes this step.
- **Options considered:** (a) keep it as is: a units guard only in `refetchSuccess`; (b) add a units guard to `refetchFailure` too; (c) a per-request token on the item, checked by both. Criteria: how realistic the scenario is given cleanup, the cost of each option, how easy it is to defend.
- **Decision & justification:** (a). In the student's words: "late responses are cut off at the source: the effect checks `signal.aborted` in both `then` and `catch`, so after cleanup neither success nor failure is dispatched. The units check in `refetchSuccess` stays as a second safeguard for the invariant `temp` in `item.units`. A late error at worst gives a false message, not wrong data. (b) doesn't cover the same-units case; (c) changes the `SavedLocation` shape and needs a temporary field in storage for something the effect already solves."
- **Concepts explained:** —
- **TODO:** When writing `useLocationRefetch`, check `signal.aborted` on both the success and the failure path (the student's own contract). Next: `useLocalStorage`.

## 2026-12-09 — `useLocalStorage` design

- **Did:** Student designed the persistence hook. No code written yet.
- **Options considered:** Coach asked: the hook's signature; how it handles corrupt JSON and wrong-shape data, and where `normalizeStored` lives; whether storage is read on every render or once. Reading: `docs/hooks.md` → Custom Hooks; `useState` → "Avoiding recreating the initial state".
- **Decision & justification:** In the student's words:
  - Signature: `const [value, setValue] = useLocalStorage<T>(key, initialValue, parse)`.
  - Invalid JSON or a missing key: `JSON.parse` runs inside `try/catch`, and on error the hook returns `initialValue`.
  - Wrong shape: "the generic hook doesn't know what the right shape is, so a `parse(unknown) => T` passed in from outside checks it".
  - Everything weather-specific lives outside, in `state/savedLocationsStorage.ts`. `useSavedLocations` passes `parse`, which filters out invalid items via `isSavedLocation`, and `normalizeStored` (`loading`/`error` → `idle`) as the `init` of `useReducer`. "`parse` decides whether the stored data can be trusted; `normalizeStored` decides what state the app starts in."
  - Storage is read once, on the first render, through a lazy initializer `useState(() => read(key))`.
- **Concepts explained:** Coach pointed out two things to handle while writing: `setItem` can throw too (quota exceeded, private mode), and the console must stay clean; and whether the hook needs its own `useState` copy when the reducer is the source of truth.
- **TODO:** Student writes `useLocalStorage` and `savedLocationsStorage.ts`. Test-strategy decision (how to test a hook, what is behavior and what is detail) comes with the hook's tests.
- **Update (same day):** Student committed the reducer and its tests (`70e4927`, `b8e7872`, `ea9c8f7`).

## 2026-12-09 — `useLocalStorage` & storage helpers (review)

- **Did:** Student wrote `src/hooks/useLocalStorage.ts` and `src/state/savedLocationsStorage.ts`, and turned `Units`/`Status` into `as const` arrays (`UNITS`, `STATUSES`) with derived types, used for runtime checks. The hook returns `{ initialValue, save }` and no longer `[value, setValue]`. It reads once through a lazy `useState`, `readStorage` catches a missing key, bad JSON and `parse` errors by returning `fallback`, and `save` swallows `setItem` errors. In the storage helpers, `parseSavedLocations` filters through the `isSavedLocation` type guard and drops duplicate ids, and `normalizeStored` maps `loading`/`error` → `idle` without `error`. Coach review: lint, format and `tsc` are clean; 23/23 tests pass.
- **Options considered:** Review points: (1) the API change from `[value, setValue]` to `{ initialValue, save }`: justification asked; (2) the empty `catch {}` in `save` loses data silently: is that acceptable, or should the caller learn about it; (3) `initialValue` is read once per mount, so a changed `key` is not re-read (a limit of a generic hook).
- **Decision & justification:** In the student's words:
  1. `{ initialValue, save }` instead of `[value, setValue]`: "a `useState`-style pair promises that `value` is always current, but the source of truth is the reducer. After the first render `useReducer` ignores `initialArg`, so the hook's `value` would become a copy that nobody reads. Anyone who took `value` instead of `items` would get data that disagrees with the reducer. This way there is one copy of the data instead of two, and one render per action instead of two."
  2. Swallowed `setItem` error: kept on purpose with a comment ("quota exceeded or storage unavailable: keep working in memory"). The student accepts a silent loss of persistence.
  3. `key` is fixed at mount (`useState(key)`), so later changes are ignored.
- **Concepts explained:** —
- **TODO:** Test-strategy decision; then tests for `useLocalStorage` and `savedLocationsStorage`.

## 2026-12-09 — Test strategy: `useLocalStorage` & storage helpers

- **Did:** Student wrote a test plan for the persistence layer. Tests not written yet.
- **Options considered:** Hook: (a) `renderHook`, (b) a hand-written test component, (c) only indirectly through `useSavedLocations`/components. Storage: (a) real jsdom storage, (b) full mock via `vi.spyOn(Storage.prototype, …)`, (c) real storage with mocks only for failures. Do pure helpers need React? Criteria: contract vs implementation, how to reproduce edge cases, isolation, branch coverage. Reading: `docs/README.md` → Testing strategy (Vitest, RTL `renderHook`, `vi.spyOn`).
- **Decision & justification:** In the student's words:
  - **Hook: (a) `renderHook`.** "The test calls the hook the way its caller does. (b) is the same with extra noise; (c) can't reproduce quota or bad JSON precisely."
  - **Storage: (c), the real jsdom storage, mocked only for errors.** "The test checks the result (`getItem` after `save`), not which methods were called; a full mock would test the implementation."
  - **Storage helpers:** no React. They are pure functions, tested like the reducer: input → output.
  - **Hook contract to test:** `initialValue` is `fallback` when the key is missing, the JSON is bad or `parse` throws, and `parse(data)` otherwise. `parse` receives parsed JSON, not a string. `save` writes `JSON.stringify(value)`. `save` keeps the same reference across rerenders, because effect deps rely on it. Storage is read once: change the storage, rerender, `initialValue` stays the same. The key is fixed at mount. A `setItem` error doesn't escape and `console.error` is not called.
  - **Implementation details, not tested:** the two `useState`s, `useCallback`, call counts of `getItem`/`parse`. "If I replace `useState` with `useRef`, all these tests must stay green."
  - **Edge cases:** bad JSON is seeded before `renderHook`. A foreign shape is a throwing `parse` in hook tests; the real shapes are tested in `parseSavedLocations`. Quota and unavailable storage are simulated with `vi.spyOn(Storage.prototype, 'setItem' | 'getItem')` throwing a `DOMException`.
  - **Isolation:** `localStorage.clear()` in `beforeEach`, `vi.restoreAllMocks()` in `afterEach`; RTL auto-cleanup; frozen inputs.
  - **Coverage:** every `readStorage`/`save` branch. In `isSavedLocation`, `it.each` breaks one field at a time, because v8 counts each `&&` operand as a branch. NaN/Infinity can't come from JSON, so they are tested by calling the exported guard directly. `parseSavedLocations`: not an array, an invalid item, a duplicate id, valid items. `normalizeStored`: `loading`/`error` → `idle` without `error`; `idle`/`success` return the same object (`toBe`).
- **Concepts explained:** —
- **TODO:** Student writes the tests; coach reviews.

## 2026-12-09 — Persistence tests (review)

- **Did:** Student wrote `src/hooks/useLocalStorage.test.ts` and `src/state/savedLocationsStorage.test.ts` following the logged strategy. Hook tests use `renderHook` with real jsdom storage: a missing key; bad JSON, `parse` rejection and an unreadable storage give the fallback; a value read once; `save` writes JSON; `save` keeps its reference across rerenders; the key fixed at mount; a failing write neither throws nor logs. Storage-helper tests use plain unit tests with `it.each` accept/reject tables, ordering and duplicate-id rules in `parseSavedLocations`, and `normalizeStored` returning the same object for `idle`/`success`. Coach review: lint, format and `tsc` are clean; 59/59 tests pass. Coverage: 97.1% statements, 97.8% branches, 96.8% functions, 96.8% lines; `useLocalStorage` and `savedLocationsStorage` at 100%. The only uncovered code is the reducer's `assertNever` branch, unreachable by design.
- **Options considered:** — (implementation of the logged test strategy)
- **Decision & justification:** — (follows the logged strategy)
- **Concepts explained:** The test "`parse` receives parsed JSON" is covered implicitly: `parseNumber` would reject the string `'1'`.
- **TODO:** Commit; next layer: `useSavedLocations` (the reducer, `useLocalStorage` and the sync effect).

## 2026-12-09 — End of session: open decision points

- **Did:** Session ended at the student's request. Done today: the `temp` field, the reducer with tests, `ban-ts-comment`, `useLocalStorage` and storage helpers with tests (59 tests; coverage ~97%). The persistence layer (`useLocalStorage`, storage helpers, their tests, the `UNITS`/`STATUSES` change) is not committed yet. Reconciled the decision points.
- **Options considered:** —
- **Decision & justification:**
  - `useState` vs `useReducer`: decided (`useReducer`), logged 2026-12-08.
  - Custom-hook boundary: decided (`useWeatherSearch` / `useSavedLocations` split; `useLocalStorage` API `{ initialValue, save }`), logged today.
  - Test strategy, persistence layer: decided today. Network mocking (MSW vs `vi` stubs) and component tests: Unresolved (not student's call). Not reached yet.
  - `useEffect` correctness: refetch effect designed (status-gated, abort in cleanup, `signal.aborted` checked on both paths); the search effect is not implemented yet. Unresolved (not student's call). Not reached in code.
  - Error Boundary design: Unresolved (not student's call). Not reached.
  - Deploy target: Deferred by student. Revisit at the end.
- **Concepts explained:** —
- **TODO:** Next session: commit the persistence layer; `useSavedLocations`, starting with the open question of what the sync effect writes on the first render.

## 2026-12-10 — Session start: `useSavedLocations`

- **Did:** Resumed from the 2026-12-09 log. The persistence layer is still uncommitted; the student commits it. Next layer: `useSavedLocations` (`useReducer` + `useLocalStorage` + a sync effect). No code written.
- **Options considered:** —
- **Decision & justification:** — (no decision this step)
- **Concepts explained:** —
- **TODO:** Commit the persistence layer. Answer: what does the sync effect write on the first render, and is that a problem?
- **Update (same day):** Student committed the persistence layer (`d878a73`, `bae43fc`, `1a77d1b`).

## 2026-12-10 — Sync effect on the first render

- **Did:** Student analysed what `useEffect(() => save(items), [items, save])` writes right after mount. No code written.
- **Options considered:** Three storage cases: valid `success` items; a `loading` item plus a broken item; a missing key.
- **Decision & justification:** Keep the write on mount. In the student's words: "the effect writes `normalizeStored(parseSavedLocations(storage))` once after mount. It's harmless and even useful: normalization happens on every load anyway, and the write saves its result, so the storage doesn't collect garbage." Cases: (1) the same content again; (2) the broken item is dropped for good and `loading` becomes `idle`: "the storage repairs itself"; (3) `[]`: the key is created on the first visit, though the user did nothing.
- **Concepts explained:** Coach added: (a) self-repair also means silent data loss. If a later version changes the `SavedLocation` shape, the old items fail `isSavedLocation` and get wiped on the first load, so a shape change would need a migration or a versioned key. (b) In dev, StrictMode runs the effect twice on mount. That is harmless because the write is idempotent (same `items`, same JSON).
- **TODO:** Decide the return shape of `useSavedLocations`.

## 2026-12-10 — `useSavedLocations` return shape

- **Did:** Student chose the hook's public API. No code written.
- **Options considered:** (a) `{ items, dispatch }`; (b) `{ items, … }` with named functions hiding `dispatch`; (c) a mix (named `add`/`remove` plus raw `dispatch` for `useLocationRefetch`). Criteria: where `id`/`fetchedAt` are created, what components know about action types and payloads, reference stability in effect deps, what the hook test checks, the `useLocationRefetch` signature. Reading: `docs/hooks.md` → Custom Hooks; React docs `useReducer`.
- **Decision & justification:** (b): `useSavedLocations` returns `{ items, actions }`, where `actions` is a stable object `{ add, remove, startRefetch, completeRefetch, failRefetch }`. In the student's words: "components and `useLocationRefetch` know neither the action strings nor the payload shape; the reducer's internals are hidden in one hook; the hook test checks behavior, and the action format is already covered by the reducer tests." Where the data comes from: `id` comes from geocoding, and `toSavedLocation(result)` maps a search result to `NewSavedLocation`. `fetchedAt: Date.now()` is set by `fetchCurrentWeather` when the response arrives, the same way for search and refetch.
- **Concepts explained:** —
- **TODO:** How `actions` stays the same reference across renders; `useLocationRefetch` now takes `actions` (or single callbacks) instead of `dispatch`; the numeric geocoding `id` → `string` conversion belongs in `toSavedLocation`. Student writes `useSavedLocations` and its tests; coach reviews.

## 2026-12-10 — `useSavedLocations` (review)

- **Did:** Student wrote `src/hooks/useSavedLocations.ts`: `useLocalStorage` with `parseSavedLocations`, then `useReducer` with `normalizeStored` as `init`, a sync effect `save(items)`, and `actions` built with `useMemo(…, [])` over `dispatch`. They also added `SavedLocationsActions` to `src/types/weather.ts` and `SAVED_LOCATIONS_KEY` in `src/constants/storageKeys.ts`. Tests (`renderHook` + real jsdom storage) cover: an empty start writes `[]`; restore normalizes and writes back the cleaned list; each action wired once; `actions` keeps its reference after a change; changes survive a remount. Coach review: lint, format and `tsc` are clean; 67/67 tests pass; coverage is 97.6% statements and 97.8% branches. The only uncovered code is the reducer's `assertNever`, unreachable by design.
- **Options considered:** Review points: (1) `useMemo` is documented as a performance hint, not a guarantee ("React may throw away the cache"), yet `actions` stability is part of the hook's contract because effect deps rely on it. Alternatives: `useMemo`, a lazy `useState(() => …)`, `useRef`. The student's call. (2) The test "loading, then success" asserts only the final state, so the name promises more than it checks: either assert `loading` in between or rename it.
- **Decision & justification:** Pending: the student's call on (1) and (2).
- **Concepts explained:** `dispatch` from `useReducer` is stable, which is why `[]` deps pass `exhaustive-deps`.
- **TODO:** Answer (1) and (2); commit; next: `useLocationRefetch` with the new `actions` signature.
- **Update (same day):** (1) Student switched `actions` to a lazy `useState(() => ({ … }))`. In the student's words: "a lazy `useState` guarantees the same reference for the whole life of the component, while `useMemo` only promises it, and that stability is part of the contract. If the reference changed, the effect in `useLocationRefetch` would run cleanup, `abort()` would cut off the current request, and the `loading` status would start it again." Lint and `tsc` are clean; hook tests pass. (2) The "loading, then success" test: answer still owed.
- **Update (same day):** (2) Student ran the mutation check: with `startRefetch` replaced by `() => {}`, the item stays `success`, the reducer accepts a response only in `loading`, and the test goes red. But the failure points at `completeRefetch`. Chose an explicit check over renaming. In the student's words: "now the test fails right at the cause, `expected 'success' to be 'loading'`, straight after `startRefetch`." Both refetch tests now assert `loading` between the steps. Lint, format and `tsc` are clean; 67/67 tests pass. `startRefetch` restored.

## 2026-12-10 — Test strategy: network mocking

- **Did:** Student chose how tests replace the network, per layer. No code written.
- **Options considered:** (a) stub `fetch` (`vi.spyOn(globalThis, 'fetch')` / `vi.stubGlobal`); (b) `vi.mock` of the API module; (c) MSW. Criteria: what is really checked (URL building, Open-Meteo parsing, or only the hook's reaction), how to reproduce abort, coupling to the implementation, cost. Reading: `docs/README.md` → Testing (Vitest mocking, MSW).
- **Decision & justification:** In the student's words:
  - **`api/weather.ts` (`fetchCurrentWeather`, `geocodeCity`): (a) `vi.spyOn(globalThis, 'fetch')`.** The tests check the URL and parameters (`latitude`, `longitude`, `temperature_unit`); parsing the Open-Meteo response into `Weather` with `fetchedAt`; errors with a clear message (non-2xx HTTP, network failure, empty geocoding); the geocoding `id` as a string; and that `signal` is passed to `fetch`. "If `fetch` is replaced, these tests change, because they test the HTTP layer."
  - **`useLocationRefetch`: (b) `vi.mock('../api/weather')`.** The tests check only the hook's reaction: when a request runs, with which `units`, and what is called on success, failure and cancel. "If `fetch` is replaced, nothing changes: the hook knows nothing about HTTP."
  - **Abort in the hook:** the mocked `fetchCurrentWeather` returns a promise controlled by the test and records the `signal` it got. Scenario 1: the request hangs, then unmount, then `signal.aborted === true`; reject with `AbortError` as real `fetch` does, and `failRefetch` is not called. Scenario 2: cancel, then resolve with weather, and `completeRefetch` is not called.
  - **Cost:** no new dependency, a few lines per test; a `deferred()` helper for a controllable promise lives once in the test utilities.
- **Concepts explained:** —
- **TODO:** Student writes `api/weather.ts` and its tests first, then `useLocationRefetch`.
- **Update (same day):** API-layer details, in the student's words:
  1. `fetchedAt` is tested with `setSystemTime`, faking only `Date`.
  2. Error text is created in `fetchJson`. `AbortError` passes through unchanged, and the hook checks `signal.aborted` in both `then` and `catch`. Messages are constants that the tests import: a `fetch` rejection that is not a cancel gives `new Error(NETWORK_ERROR)` ("Нет соединения"); a non-2xx response or a wrong shape gives `new Error(SERVICE_ERROR)` ("Сервис погоды недоступен").
  3. An empty geocoding result is not an error. `geocodeCity` returns `GeoLocation | null` and does not reject, so the UI decides how to show "not found" (through `useWeatherSearch`). The API tests check empty `results` → `null`; the search-hook test checks what the user sees for `null`.

## 2026-12-10 — API layer: `geocodeCity` / `fetchCurrentWeather` (review)

- **Did:** Student wrote `src/api/weather.ts` and its tests (`vi.spyOn(globalThis, 'fetch')`, per the logged strategy), plus `src/constants/api.ts` (URLs, `TEMPERATURE_UNIT` map), `src/constants/messages.ts` (`NETWORK_ERROR`, `SERVICE_ERROR`), `src/utils/guards.ts` (`isRecord`, `isFiniteNumber`) and the `GeoLocation` type. `fetchJson` has two `try` blocks. After `fetch` fails: `signal.throwIfAborted()`, otherwise `NETWORK_ERROR` with `cause`. Non-2xx gives `SERVICE_ERROR`. After `response.json()` fails: `throwIfAborted()`, then `SyntaxError` gives `SERVICE_ERROR` and anything else `NETWORK_ERROR`. `geocodeCity` returns `null` for a missing or empty `results`, rejects a wrong shape, and turns the numeric `id` into a string. `fetchCurrentWeather` validates `current` and sets `fetchedAt` from `Date.now()`. Tests cover URLs and params, both units, shape-rejection tables, HTTP status, network failure with `cause`, bad JSON, a failure while reading the body, and three cancel cases: fetch fails after abort, a custom `reason` passes through unchanged ("the signal decides, not the error name"), and abort while reading the body. Coach review: lint, format and `tsc` are clean; 94/94 tests pass; coverage is 98.4% statements and 98.7% branches; `api/weather.ts` at 100%.
- **Options considered:** Review points: (1) `isRecord`/`isFiniteNumber` now exist twice: in `utils/guards.ts` and privately in `state/savedLocationsStorage.ts`. (2) In the body-abort test, the student collects the error through `.catch` instead of `rejects.toBe`. Asked why.
- **Decision & justification:** Pending: the student's call on (1); explanation of (2) owed.
- **Concepts explained:** `signal.throwIfAborted()` throws `signal.reason`: a `DOMException` `AbortError` by default, or the custom reason passed to `abort(reason)`.
- **TODO:** Answer (1) and (2); commit; next: `useLocationRefetch` with `vi.mock('../api/weather')` and a `deferred()` helper.
- **Update (same day):** (1) Student moved the storage helpers onto `utils/guards.ts`, so `isRecord`/`isFiniteNumber` now exist once and both `savedLocationsStorage.ts` and `api/weather.ts` import them. In the student's words: "the risk outweighs the cost: if someone fixes one copy (say, starts rejecting `-0` or `NaN`) and forgets the other, storage and API validation silently drift apart; the shared dependency is cheap here." The `savedLocationsStorage` tests pass unchanged. (2) Explain-back, in the student's words: "arguments to `toBe(...)` are evaluated when the `expect` line runs, not after the promise settles. In the neighbouring tests `abort()` runs before the request, so `signal.reason` already holds the `DOMException`. Here `abort()` runs inside the mocked `response.json()`, so the test would fail with `expected DOMException{…AbortError…} to be undefined`." Lint, format and `tsc` are clean; 94/94 tests pass.
- **Update (same day):** Explain-back, in the student's words: the `savedLocationsStorage` tests did not change "because they test only the module's public functions; they never called the private `isRecord` and `isFiniteNumber` directly." Coach added: this is the behavior-vs-implementation rule from the test strategy, confirmed by a real refactor.
- **Update (same day):** Student committed the API layer (`de95219`, `0f3fdfc`, `1813ed8`).

## 2026-12-10 — `useLocationRefetch` (review)

- **Did:** Student wrote `src/hooks/useLocationRefetch.ts`. It takes `item` and only the callbacks it needs (`Pick<SavedLocationsActions, 'completeRefetch' | 'failRefetch'>`). The effect returns early unless `status === 'loading'`; deps are the primitive fields plus the two callbacks; the request runs with `item.units`; `signal.aborted` is checked on both the success and the failure path; cleanup calls `abort()`. Also added: `src/utils/errorMessage.ts` (`toErrorMessage(unknown)` returns `Error.message`, or `UNKNOWN_ERROR` for non-`Error` values and empty messages) with tests; `src/test/deferred.ts`, excluded from coverage in `vite.config.ts`. Hook tests mock `../api/weather` with a `deferred()` promise and cover: no request on mount for `idle`/`success`/`error`; one request for `loading` with the item's point and units; no second request after a rerender with a new item object; success → `completeRefetch` with the item's units; failure → `failRefetch` with the message, or the generic one for a non-`Error`; unmount → abort, after which neither a late rejection nor a late resolve reports anything; leaving `loading` aborts. Coach review: lint, format and `tsc` are clean; 110/110 tests pass; coverage is 98.6% statements and 98.8% branches.
- **Options considered:** Review point: `toErrorMessage` shows any `Error.message` to the user. The API layer always throws one of the friendly constants, but an unexpected `Error` (a bug, e.g. a `TypeError` with "Cannot read properties of undefined") would reach the UI as is. Options: (a) keep it, any message is shown; (b) show only known messages and map everything else to `UNKNOWN_ERROR` (and log the original?); (c) mark user-facing errors with a type of their own. Criteria: what is surfaced vs logged, what the user can act on, whether a clean console is kept. This links to the open error-handling / Error Boundary decision.
- **Decision & justification:** Pending: the student's call.
- **Concepts explained:** —
- **TODO:** Decide on (a)/(b)/(c); commit; next: `useWeatherSearch`.
- **Update (same day):** Decision on surfaced vs logged errors: (c), a `UserFacingError` type. In the student's words:
  1. "The user benefits only from texts like 'No connection. Check your internet connection…' that suggest an action, so (a) is out."
  2. Two kinds of failure. Expected ones (network, service unavailable, city not found) are normal app behavior. Unexpected ones (a bug like `undefined.temp`) show `UNKNOWN_ERROR` to the user, and the original goes to `console.error`.
  3. "Whoever throws the error must decide whether its text can be shown: only they know it was written for a person. (b) is worse: `toErrorMessage` would need a list of all known strings to compare against. Add a new text to `messages.ts`, forget the list, and the user gets `UNKNOWN_ERROR` instead of a proper message. With (c) the decision is made in one place and written explicitly."
  4. "The same policy as the Error Boundary: the user sees a safe fallback and the original is logged (the task requires 'the error is logged'). One rule for both places: show only a `UserFacingError`, everything else is a generic text plus a log."
  - Plan: the API throws `new UserFacingError(…)` instead of `new Error(…)`, keeping `cause`; a cancel still rejects with `signal.reason`. `toErrorMessage` becomes `reportError(error: unknown): string`, a function with an explicit side effect. Tests: API errors are `UserFacingError` instances. `reportError` does not call `console.error` for a `UserFacingError`, and returns `UNKNOWN_ERROR` and logs the original for a plain `Error`, a string or `undefined`. The hook's "not an Error" test becomes "an unexpected error gives the generic text and a log".
  - Cost, in the student's words: "one more error type, and every future place that throws text for the user must remember `UserFacingError`."
- **Concepts explained:** Coach noted the tension with TASK.md Feature 5, "the console stays clean". That holds for expected failures, which never log, while an unexpected bug is logged on purpose. In tests, spy on `console.error` with a `mockImplementation` so the test output stays clean.

## 2026-12-10 — `UserFacingError` & `reportError` (review)

- **Did:** Student wrote `src/utils/errors.ts`: `class UserFacingError extends Error` with `override name = 'UserFacingError'`, and `reportError(unknown): string`, which returns the message of a `UserFacingError` and otherwise logs the original with `console.error` and returns `UNKNOWN_ERROR`. `toErrorMessage` was replaced. The API layer now throws `UserFacingError` everywhere, keeping `cause`; cancel still rejects with `signal.reason`. API tests assert `rejects.toThrow(new UserFacingError(…))`. `errors.test.ts` covers `instanceof`, `name` and `String(error)`; no log for a `UserFacingError`; a generic message plus one log for a plain `Error`, a string, `undefined` and a look-alike object `{ name: 'UserFacingError', message }`. The `console.error` spy is muted. In the hook, an unexpected bug becomes `UNKNOWN_ERROR` and is logged once. Coach review: lint, format and `tsc` are clean; 112/112 tests pass with no stderr noise; coverage is 98.6% statements and 98.75% branches. Coach confirmed with a throwaway probe test that Vitest's `toThrow(errorInstance)` checks the class as well as the message, so the API tests would fail if a `throw` reverted to a plain `Error`.
- **Options considered:** —
- **Decision & justification:** — (implements the logged decision (c))
- **Concepts explained:** The look-alike test shows why `instanceof` was chosen over checking `name`: the type is proven by the constructor, not by a field anyone can set.
- **TODO:** Optional: a one-line "why" comment at `console.error` (expected failures never log). Commit; next: `useWeatherSearch`.

## 2026-12-10 — `useWeatherSearch`: state shape

- **Did:** Student chose the state shape for the search hook. No code written.
- **Options considered:** (a) "not found" as text inside `error`; (b) a separate `notFound` status in a union discriminated by `status`; (c) `success` with `data: null`. Criteria: impossible states, the a11y role for "not found" vs a failure, the link to `UserFacingError` / `geocodeCity` returning `null`, how tests assert it. Reading: TypeScript narrowing (discriminated unions), `docs/hooks.md` → Basic Hooks.
- **Decision & justification:** (b) a separate `notFound` status. In the student's words:
  1. Impossible states: "data exists only on success and text only on error; the type simply won't let through success without data, error without text, or loading with an old error. TS narrows the type by status, so null checks and `!` are not needed." (c) "is that same impossible state, just made legal: everyone who reads data must remember about null." With (a), "not found" can be told apart from a failure only by comparing text.
  2. A11y: "'not found' is information, not an alarm, so it needs `role="status"`; `role="alert"` stays for failures." (b) gives it its own branch; (a) would announce it as an alert; with (c) the branch is chosen by a non-obvious `data === null` check.
  3. `UserFacingError`: "`geocodeCity` already returns `null` and doesn't throw: 'not found' is a normal answer." (a) would push it through the failure mechanism; (c) is compatible but hides the outcome inside success.
  4. Tests: in the hook, `toStrictEqual({ status: 'notFound', query: 'Atlantis' })` plus "`fetchCurrentWeather` not called"; "one assertion sets the whole contract". In the component, `getByRole('status')` with the text and `queryByRole('alert')` is `null`. With (a), the tests compare strings and break in two places when the wording changes; (c) needs a separate success + null test.
- **Concepts explained:** —
- **TODO:** Student lists the fields of each branch (idle / loading / success / notFound / error), e.g. whether loading keeps the query and whether success keeps it beside the data. Next: the `useEffect` correctness decision for search (stale responses, abort on a new query or unmount), then the student writes the type and the hook.
- **Update (same day):** Branch fields, in the student's words: `SearchState` is one of five states, each identified by `status` and carrying only its own fields: `idle` has none; `loading` has `query` (what is being searched); `success` has `data`, the place found plus its weather (`id`, `name`, `latitude`, `longitude`, `units`, `weather` with `temp`, `code`, `fetchedAt`); `notFound` has `query` (what was searched); `error` has `error` (the text). Follows from this shape: `loading` keeps no previous data, so the old result is cleared when a new search starts. Asked the student to confirm that this is intended.
- **Update (same day):** (1) `success.data` reuses `NewSavedLocation`. Asked the student for the one-line reason: still owed. (2) Confirmed: `loading` keeps no old data, so the previous result disappears at once. In the student's words: "it is the card of another city, and its Save would save the wrong city."

## 2026-12-10 — `useWeatherSearch`: effect cleanup & trigger

- **Did:** Student analysed how the search effect handles stale responses. No code written.
- **Options considered:** (a) `AbortController`, with `abort()` in cleanup; (b) an `ignore` flag set in cleanup; (c) a request counter/id in a `ref`. Criteria: the two-step chain (`geocodeCity` → `fetchCurrentWeather`) and extra network requests; what triggers the effect (a repeat search for the same city); StrictMode double-invoke; consistency with `useLocationRefetch` and its tests. Reading: `docs/hooks.md` → Basic Hooks → `useEffect` (cleanup, fetching data).
- **Decision & justification:** Pending: the student's explicit pick. Analysis, in the student's words:
  1. Chain: with (a), one `signal` serves both calls. An abort during geocoding stops the chain before the weather request. If geocoding has already answered and the abort comes before the forecast call, `fetch` rejects at once with an already-aborted signal, "but then the guarantee comes from `fetch` inside the API, not from the hook itself"; so close the gap in the hook with `signal.throwIfAborted()` between the two calls. With (b)/(c), "both extra requests are visible in Network, the response is just thrown away."
  2. Trigger: deps `[query, units, requestId]`, where `requestId` grows on every submit. "A second 'Berlin' with the same units is a new `requestId`, so the effect runs again. That is the only way to repeat a search after a network error or refresh the weather."
  3. StrictMode: the double run happens only on mount, and the page mounts with an empty `query`, where the effect returns at once, so each submit sends one request.
  4. Consistency: the same technique as in `useLocationRefetch`: abort in cleanup, `signal.aborted` checked in both branches, `deferred()` tests for abort on unmount and for one request when a new params object has the same values.
- **Concepts explained:** —
- **TODO:** Explicit pick; clarify whether `query`/`units` in deps are the live input/selector values or a snapshot taken at submit; the reason for reusing `NewSavedLocation` is still owed.
- **Update (same day):** Student added what Network shows for a double run of the effect: "(a): two geocoding requests, the first marked (canceled); (b) and (c): two full geocoding requests and two weather requests; the first result is thrown away." Asked which scenario this describes (StrictMode on mount, or a new submit mid-flight). Still open: the explicit pick, the deps question (live input vs a snapshot taken at submit), the reason for `NewSavedLocation`.
- **Update (same day):** Student said the stream of questions was getting confusing; coach narrowed to one question at a time. Pick: **(a) `AbortController`**, justified by the analysis above (one `signal` for the whole chain, `throwIfAborted()` between geocoding and forecast, no extra requests in Network, the same technique and tests as `useLocationRefetch`). Still open: whether deps hold live input values or a snapshot taken at submit (next question); the reason for `NewSavedLocation` (not blocking).
- **Update (same day):** Deps resolved, in the student's words: "while the user types, the text lives in `useState` in `SearchBar`, and `searchParams` in `WeatherPage` (`query`, `units` and `requestId`) change only on submit, so the effect's dependencies stay the same." So typing or switching the units selector does not start a search; only a submit does. Decision complete; next: the student writes `SearchState` and `useWeatherSearch`.

## 2026-12-10 — `useWeatherSearch` (review)

- **Did:** Student wrote `src/types/search.ts` (`SearchParams` with `query`, `units`, `requestId`; `SearchState` as a five-branch union with `success.data: NewSavedLocation`) and `src/hooks/useWeatherSearch.ts`. The effect depends on `[query, units, requestId]`, returns early for an empty `query`, runs `searchWeather` (`geocodeCity`, then `signal.throwIfAborted()`, then `null` gives `notFound`, otherwise `fetchCurrentWeather` with the submitted units), checks `signal.aborted` on both paths, turns failures into text with `reportError`, and calls `abort()` in cleanup. Only settled results are stored, as `{ params, state }`. `loading` is not stored: the hook derives it during render when the stored answer does not match the current params (`isAnswerFor`). Tests (`vi.mock('../api/weather')` with `deferred()`) cover: idle with no request; loading with the query; a new search on a change of `requestId` / `query` / `units`, with the old result hidden; one request for a new params object with the same values; success with the place, the units and the weather; `notFound` without an error; `UserFacingError` text from either step; `UNKNOWN_ERROR` plus one log for a bug; abort on unmount; no weather request when a replaced search's city arrives late; late weather and late failures of a replaced search are ignored. Coach review: lint, format and `tsc` are clean; 127/127 tests pass; `useWeatherSearch.ts` at 100%; overall 98.8% statements and 98.95% branches.
- **Options considered:** —
- **Decision & justification:** — (implements the logged decisions: state shape (b) and cleanup (a))
- **Concepts explained:** —
- **TODO:** Explain-back: why `loading` is derived during render instead of being set at the start of the effect. The reason for `NewSavedLocation` is still owed (not blocking). Commit.
- **Update (same day):** Explain-back, in the student's words: with `loading` set at the start of the effect "there is an extra render, and in that render the data contradict each other; the project's linter forbids such code (an error, not a warning)." Coach confirmed with a throwaway probe file, deleted afterwards: a synchronous `setState` inside an effect fails `pnpm lint` with `react(set-state-in-effect)`, error level, from the `correctness` category.

## 2026-12-10 — End of session: open decision points

- **Did:** Session ended at the student's request. Done today: `useSavedLocations`, the API layer, `useLocationRefetch`, `UserFacingError` / `reportError`, `useWeatherSearch` with its type (127 tests; coverage ~98.8%). `useWeatherSearch`, `src/types/search.ts` and their tests are not committed yet. Reconciled the decision points.
- **Options considered:** —
- **Decision & justification:**
  - `useState` vs `useReducer`: decided (`useReducer`), logged 2026-12-08.
  - Custom-hook boundary: decided, logged 2026-12-09.
  - Test strategy: hooks, persistence and network mocking decided. Component tests (RTL + `userEvent`): Unresolved (not student's call). Not reached yet.
  - `useEffect` correctness: decided and implemented for both effects (refetch and search).
  - Error handling: surfaced vs logged decided (`UserFacingError`). Error Boundary placement, fallback and test-trigger button: Unresolved (not student's call). Not reached.
  - `useWeatherSearch` data type `NewSavedLocation`: chosen; the one-line reason is still owed.
  - Deploy target: Deferred by student. Revisit at the end.
- **Concepts explained:** —
- **TODO:** Next session: commit `useWeatherSearch` (feat / test / docs); then the search UI (`SearchBar`, `WeatherPage`) and the component-test strategy.

## 2026-12-11 — Session start: Error Boundary design

- **Did:** Resumed from the 2026-12-10 log. `useWeatherSearch`, `src/types/search.ts` and their tests are now committed (`dccd1ed`, `5499d30`, `442d358`). There are no components yet; `App.tsx` is still the starter placeholder. Student picked the order: the Error Boundary design first, then the component-test strategy and the search UI. No code written.
- **Options considered:** Where to start: the component-test strategy, `SearchBar` + `WeatherPage`, or the Error Boundary.
- **Decision & justification:** Start with the Error Boundary (an ordering choice, not a design decision).
- **Concepts explained:** —
- **TODO:** Error Boundary decisions, one at a time: where it sits; the fallback and recovery; what is logged; the test trigger; how it is tested.

## 2026-12-11 — Error Boundary: placement

- **Did:** Student chose where the Error Boundaries sit. No code written.
- **Options considered:** (a) one boundary around the whole app; (b) a boundary around one area only (e.g. the results); (c) several boundaries (per section, or per `SavedLocationItem`). Criteria: what stays usable when one part crashes and who owns the state; how many fallbacks can show at once; where `CrashButton` must sit to be caught; how the placement is tested. Reading: react.dev → `Component` → "Catching rendering errors with an error boundary" (`docs/README.md`).
- **Decision & justification:** A combination of (a) and (c): an outer boundary around `WeatherPage`, plus one boundary per section inside it (the search result, the saved-locations list), and none per item. In the student's words:
  1. "All the state lives in `WeatherPage` and `SearchBar`. With only (a), any render error replaces the whole `WeatherPage`, so the typed query and the search params are lost; the list comes back from `localStorage`. With section boundaries, if the result crashes, the query in `SearchBar` and the list stay; if a list item crashes, search keeps working. With only (b), nobody catches errors in `WeatherPage` itself, and React unmounts the whole app to a white screen, so the outer boundary is needed."
  2. "At most two fallbacks, each about its own part. With one per `SavedLocationItem`, a shared cause would give N identical banners in a row."
  3. "`CrashButton` must be inside a boundary, or the error reaches the root and the demo ends in a white screen. The error is thrown during render, not in `onClick`. The button sits at the outer boundary's level: it shows the main point, that the app does not fall to a white screen." Async network failures are not the boundary's job: they are a `UserFacingError` in hook state, not render bugs.
  4. Tests: `ErrorBoundary` with a test `Thrower` that throws during render shows a fallback with `role="alert"` and no children; `console.error` is muted with `mockImplementation`, and the test checks that the error is logged; "Try again" shows the children again once `Thrower` stops throwing; `CrashButton` inside `ErrorBoundary`: a click shows the fallback; section isolation in `WeatherPage`: `vi.mock` makes `SearchResult` throw, and the section's fallback shows while the list and the query text stay.
- **Concepts explained:** —
- **TODO:** Fallback content and recovery: what "Try again" actually resets, and why the children do not throw again.

## 2026-12-11 — Error Boundary: recovery

- **Did:** Student chose how "Try again" recovers. No code written.
- **Options considered:** (a) reset `hasError` to `false` and re-render the same children; (b) reset plus a new `key` to remount the subtree; (c) `location.reload()`. Criteria: whether the children are mounted while the fallback shows, and what happens to their state; whether the cause is gone after a retry (state inside the boundary vs props/data from outside); what the user loses; whether (c) is still recovery inside React, and how it is tested in jsdom. Reading: react.dev error boundary section; "Preserving and Resetting State".
- **Decision & justification:** (a). In the student's words: "while the fallback shows, the children are unmounted and their `useState`, including the `CrashButton` flag, is already lost, so resetting `hasError` mounts them anew anyway; a `key` in (b) adds nothing. If the cause is outside, in props or data such as a broken item in `items`, the error repeats with both (a) and (b). (c) leaves React: it loses the query and the result, and can't be checked in jsdom without mocking `location`."
- **Concepts explained:** —
- **TODO:** What is logged and how (`componentDidCatch` vs React's own logging vs `reportError`).

## 2026-12-11 — Error Boundary: logging & fallback text

- **Did:** Student chose what the boundary logs and what the fallback shows. No code written.
- **Options considered:** (a) log in `componentDidCatch` with `console.error`; (b) rely on React 19's default `onCaughtError`; (c) route through `reportError`. Criteria: how many times one error reaches the console in dev and prod; what a test can check without relying on React internals; how `reportError` treats a `UserFacingError` and whether the "show only `UserFacingError`" rule applies to the fallback; what `componentStack` adds. Reading: react.dev → `Component` → `componentDidCatch`; `createRoot` → `onCaughtError` / `onUncaughtError`.
- **Decision & justification:** (a), `console.error(error, info.componentStack)` in `componentDidCatch`. In the student's words: "it can be tested with `vi.spyOn(console, 'error')` without relying on React. `componentStack` shows where in the component tree the crash happened, while the error's stack only points to a line of code. (c) doesn't fit: `reportError` would silently skip a `UserFacingError`, and a render error is always a bug, so the fallback always shows a generic text and always logs." Cost, in the student's words: "React 19 logs a caught error itself through `onCaughtError`, so it shows up in the console twice; if that gets in the way, pass a custom `onCaughtError` to `createRoot`."
- **Concepts explained:** —
- **TODO:** The test trigger: why an error thrown in `onClick` is not caught, and how `CrashButton` turns a click into a render error.

## 2026-12-11 — Error Boundary: test trigger

- **Did:** Student explained what the boundary does not catch and designed the `CrashButton` mechanism. No code written.
- **Options considered:** — (comprehension check, not a decision point)
- **Decision & justification:** — (design follows from the logged placement decision)
- **Concepts explained:** Student's own words: "the click handler runs after render and commit, outside the tree React is rendering at that moment, so an error thrown there does not pass through the boundary and goes to the global `window.onerror` as an uncaught exception." Mechanism: "the click calls `setShouldCrash(true)`, React re-renders `CrashButton`, and `if (shouldCrash) throw new Error(...)` in its body throws during render; the nearest boundary above catches it."
- **TODO:** Boundary tests: what to assert on `console.error` when React logs the same error too.

## 2026-12-11 — Error Boundary: test strategy for logging

- **Did:** Student chose how the boundary tests check logging. Error Boundary design is complete; the student writes `ErrorBoundary`, `CrashButton` and their tests next. No code written yet.
- **Options considered:** (a) count calls with `toHaveBeenCalledTimes`; (b) check a specific call with `toHaveBeenCalledWith`; (c) spy on `ErrorBoundary.prototype.componentDidCatch`. Criteria: which breaks when React changes its own logging; which goes red if our `console.error` is removed (mutation check); behavior vs implementation detail. Reading: `docs/README.md` → Testing (Vitest mocking).
- **Decision & justification:** (b), `toHaveBeenCalledWith(error, expect.stringContaining('Thrower'))`. In the student's words: "(a) breaks if React changes the number of its own logs while our code didn't change. (c) stays green even with `console.error` removed, and it tests an implementation detail. In (b) our signature `(error, componentStack)` differs from React's call, which starts with a format string, so the test fails exactly when our log disappears and checks observable behavior: the error is logged along with its place in the tree."
- **Concepts explained:** Coach added: React's own call starts with a format string in the development build, which is what Vitest runs. The production build logs differently, but that does not affect the tests.
- **TODO:** Student writes `ErrorBoundary` (class; `getDerivedStateFromError`, `componentDidCatch`, a generic fallback with `role="alert"` and "Try again" that resets `hasError`) and `CrashButton`, plus the tests; coach reviews. Then: the component-test strategy and the search UI.

## 2026-12-11 — `ErrorBoundary` & `CrashButton` (review)

- **Did:** Student wrote `src/components/ErrorBoundary/ErrorBoundary.tsx` (class; `getDerivedStateFromError` → `hasError: true`; `componentDidCatch` logs `console.error(error, info.componentStack)`; the fallback shows the `message` prop in `role="alert"` plus a "Try again" button that resets `hasError`), `src/components/CrashButton/CrashButton.tsx` (`useState` flag, `throw` in the component body) and a shared `src/components/Button/Button.tsx` (defaults `type="button"`). Tests: the fallback alert when a child throws; the log via `toHaveBeenCalledWith(renderError, expect.stringContaining('Thrower'))`; "Try again" brings the children back; a `CrashButton` click inside a boundary shows the fallback and removes the button. `Thrower` reads a module-level `shouldThrow` flag, which answers the coach's question: the cause lives outside the unmounted component, so the test switches it off before "Try again". Coach review: lint, format and `tsc` are clean; 131/131 tests pass with no stderr noise; coverage is 98.9% statements and 99% branches. Coach checked React's dev `defaultOnCaughtError`: it logs `"%o\n\n%s\n\n%s\n", error, …`, so the logging test catches only the boundary's own call, as the student argued.
- **Options considered:** Review points: (1) the fallback text comes in as a `message` prop, not a fixed string: reason asked; (2) the "Try again" test could also assert the alert is gone (optional).
- **Decision & justification:** Pending: the reason for (1).
- **Concepts explained:** —
- **TODO:** Answer (1); commit; next: the component-test strategy and the search UI.
- **Update (same day):** (1) In the student's words: "there will be three boundaries but one component. The outer one shows a generic text; the section ones name their part ('Couldn't show the search result', 'Couldn't show saved cities'). With the string hard-coded, I'd need three identical classes, and class components beyond the single boundary are not allowed."

## 2026-12-11 — Test strategy: components

- **Did:** Student chose how component tests replace their dependencies. No code written.
- **Options considered:** (a) `vi.mock('../api/weather')`, with the real components and hooks; (b) `vi.mock` of `useWeatherSearch` returning a prepared `SearchState`; (c) `vi.spyOn(globalThis, 'fetch')`. Criteria: what the test really checks (the user flow vs markup per status); which tests break when the hook's internals change but the behavior doesn't; overlap with the hook and API tests; how to show "Loading…" while a request hangs (`deferred()`). Reading: `docs/README.md` → Testing; RTL Guiding Principles, "Which query should I use?".
- **Decision & justification:** In the student's words:
  - **`SearchResult`: no mocks.** "It gets `state` as a prop, so I test it by rendering each of the five statuses."
  - **`WeatherPage`: (a), `vi.mock('../api/weather')` with `deferred()`.** "The real chain 'input → submit → Searching… → result or error → Save → list' is checked the way the user sees it, through `getByRole`, and the test doesn't break when the hook is reworked. (b) would check only markup already covered by the `SearchResult` tests; (c) would repeat the HTTP parsing already covered by the API tests."
- **Concepts explained:** —
- **TODO:** How the section-isolation test (a throwing `SearchResult`) fits with `vi.mock` being hoisted and file-scoped; then the student writes `SearchBar`, `SearchResult`, `WeatherPage`.
- **Update (same day):** Section-isolation test. Options: (a) a separate file; (b) one file with a `vi.mock` factory switching between `vi.importActual` and a throwing component by a flag; (c) no mock, data that makes the real `SearchResult` crash. Reading: Vitest `vi.mock` (hoisting), `vi.importActual`. Decision: (a), `WeatherPage.isolation.test.tsx`. In the student's words: "each file runs exactly one `SearchResult`, and that's visible from the file header; the mock can't leak into other tests because Vitest isolates modules per file. (c) is out: after validation in the API and `parseSavedLocations` there should be no 'killer data', and any found must be fixed, not used."

## 2026-12-11 — Search UI: `SearchBar`, `SearchResult`, `WeatherCard`, `WeatherPage` (review)

- **Did:** Student wrote:
  - `SearchBar`: a `<search>` + `<form>` with a controlled `input` and units `select`, both on local `useState`. Units are narrowed with `UNITS.find` instead of an `as` cast. `onSearch(trimmedQuery, units)` runs only on submit. Search is disabled while loading or while the query is blank.
  - `SearchResult`: always renders an `<output>` (implicit `role="status"`) for "Searching…" and "not found"; the error goes into `role="alert"`; `success` shows a `WeatherCard` plus Save (`actions.add`). The `switch` ends with `assertNever`.
  - `WeatherCard`: an `article` named by the city, `formatTemperature`, `describeWeather`, and a `<time dateTime>`.
  - `WeatherPage`: `searchParams` with `requestId`, `useWeatherSearch`, `useSavedLocations` and the search-section `ErrorBoundary`. The saved list is not rendered yet.
  - `App`: the outer `ErrorBoundary` with `UNKNOWN_ERROR` around `WeatherPage`.
  - Also: `assertNever` moved to `utils` and reused; `constants/units.ts`; message helpers in `messages.ts`.
  - Tests follow the logged strategy: `SearchResult` renders each of the five statuses; `WeatherPage` uses `vi.mock('../../api/weather')` with `deferred()` (no request on mount; progress, Search disabled, the result in the chosen units; a repeat search sends a new request; Save writes the item to storage); `WeatherPage.isolation.test.tsx` checks the section fallback while search keeps working; `App` checks the crash demo and "Try again".
  - Coach review: lint, format and `tsc` are clean; 158/158 tests pass; coverage is 99.1% statements and 96.6% branches. Uncovered branches: `SearchBar` lines 20 and 43 (the `false` sides of the two guards) and `SearchResult`'s `assertNever` (unreachable by design).
- **Options considered:** Review point: the guard `if (trimmedQuery !== '')` in `handleSubmit`. Can the UI reach it, given that the Search button is disabled for a blank query? Keep it or remove it? Asked.
- **Decision & justification:** Pending: the student's call.
- **Concepts explained:** —
- **TODO:** Answer the guard question; commit; next: `SavedLocations` / `SavedLocationItem` (with `useLocationRefetch`) and the saved-list section boundary.
- **Update (same day):** Guard in `handleSubmit`: remove it. In the student's words: "the user can't reach this check: with the submit button disabled, Enter doesn't submit the form (implicit submission per the HTML spec), so the branch is dead; the only protection is `disabled`. Even if `onSearch('')` were called, nothing breaks: `WeatherPage` gets `query: ''`, the hook returns `idle` and sends no request, it only silently hides the current result." The test "disables Search and ignores Enter while the city is empty" keeps covering this behavior.

## 2026-12-11 — Saved list: `SavedLocations` & `SavedLocationItem` (review)

- **Did:**
  - Student removed the dead guard in `SearchBar.handleSubmit` (per the logged decision).
  - New components:
    - `SavedLocations`: an empty-state text, or a `<ul>` with `key={item.id}`.
    - `SavedLocationItem`: calls `useLocationRefetch(item, actions)`; shows a `WeatherCard`, or an `article` with "No weather yet. Press Refresh." when there is no `weather`; an always-rendered `<output>` with "Refreshing…" while loading; an error `role="alert"` under the old weather. Refresh (disabled while loading) calls `startRefetch`; Remove calls `remove`; buttons are named "Refresh {city}" / "Remove {city}".
    - `WeatherPage`: renders the "Saved cities" section with its own `ErrorBoundary` (`SAVED_SECTION_ERROR`).
  - The isolation test is now two files, one per mocked section: `WeatherPage.searchCrash.test.tsx` and `WeatherPage.savedCrash.test.tsx` (the same principle as the logged decision: one mocked component per file).
  - New tests:
    - `SavedLocationItem`: old weather plus "Refreshing…" with Refresh disabled; the error alert under the old weather; no weather; a click starts a refetch without a request of its own; success calls `completeRefetch`; Remove.
    - `SavedLocations`: the empty state; the list order.
    - `WeatherPage`, saved cities: Save shows the city in the list; no request on mount, even for a stored `loading` item; a refresh sends one request even on a double click, keeps the old weather and then shows the new one; a failed refresh keeps the weather and shows the alert; removing the city above keeps another city's running refresh (not aborted); removing a city mid-refresh aborts it, and the late answer changes nothing and logs nothing.
  - Coach review: lint, format and `tsc` are clean; 173/173 tests pass with no stderr; coverage is 99.2% statements and 97.6% branches. The only uncovered branch is in `SearchBar` line 41, the `UNITS.find` guard.
- **Options considered:** Review point (explain-back): what does the test "removing the city above keeps another city's running refresh" protect, and which one-line change in the code would turn it red?
- **Decision & justification:** — (implements logged decisions)
- **Concepts explained:** —
- **TODO:** Explain-back answer; commit; then a final check against TASK.md (features 1–8, styling, deploy, which is still deferred).
- **Update (same day):** Explain-back, in the student's words: (1) "it protects against a double request: removing another city must neither restart nor cancel a Refresh already running." (2) "Replace `key={item.id}` with `key={index}`. After Berlin is removed, Paris moves to index 0 and React gives its data to the instance that used to show Berlin, while Paris's instance at index 1 unmounts. Its cleanup calls `abort()` on the running request. In the former Berlin instance the effect deps change (`id`, coordinates) while `status` is already `loading`, so the effect runs again and sends a second request." Coach confirmed: both assertions (`toHaveBeenCalledOnce`, `aborted === false`) would go red.

## 2026-12-11 — Styling approach

- **Did:** Student chose how to style the app (no CSS yet; Feature 2 asks for a clear layout). No code written.
- **Options considered:** (a) one global `index.css`; (b) CSS Modules next to each component; (c) a global base file plus modules for components. Criteria: class-name conflicts as the project grows; where to find a component's styles later; how each option interacts with tests (jsdom, `getByRole`); how much CSS a 7–8 component app really needs. Reading: Vite docs → Features → CSS (CSS Modules).
- **Decision & justification:** (c). Component modules live next to their components; the global `src/index.css` holds only the reset, variables (colors, spacing, font) and the page layout. In the student's words:
  1. "No conflicts at all in (b) and (c): Vite turns `styles.card` into a unique name, so the same `.card` in `WeatherCard` and `SavedLocationItem` don't clash. In (a) conflicts can only be avoided by a convention like BEM, which sooner or later breaks. In (c) only what must be shared stays global: variables and the reset."
  2. "A component's style is next to its `.tsx` and test; delete the component and its CSS goes too, so no dead rules. Shared values live in one place: the error color changes everywhere at once, not in eight modules."
  3. "With `css: true` in the config, Vitest processes modules and the styles reach jsdom. `getByRole` looks at roles and accessible names, not classes. jsdom respects `display: none` / `visibility: hidden`, and `getByRole` won't find such elements, which is right because the user doesn't see them either. Tests don't rely on class names, with one exception: the `Button` contract that an external `className` reaches the button without overwriting the base one."
  4. "Not much: `index.css` of about 40–60 lines; small modules for `Button` (base, `:focus-visible`, `:disabled`, primary/danger variants), `SearchBar`, `WeatherCard`, `SavedLocations`/`SavedLocationItem`, `SearchResult`, `ErrorBoundary`; `CrashButton` uses a `Button` variant. About 6–7 modules of 10–30 lines."
- **Concepts explained:** Coach confirmed `css: true` in `vite.config.ts`.
- **TODO:** Student writes the styles and the `Button` `className`/variant contract with its test; coach reviews. Then: deploy (deferred until now).

## 2026-12-11 — Styles & `Button` contract (review)

- **Did:** Student styled the app per the logged approach (c).
  - Global `src/index.css` (imported in `main.tsx`): variables, reset, `:focus-visible`, `#root` layout.
  - CSS Modules next to `Button`, `ErrorBoundary`, `SearchBar`, `SearchResult`, `WeatherCard`, `SavedLocations`, `SavedLocationItem` and `WeatherPage`.
  - `Button` gained `variant` (`primary` / `secondary` by default / `danger`) and `iconOnly`, and merges an outer `className` after its own classes. Tests: an outer class is added without replacing the base ones; the default equals `secondary`; `iconOnly` and each variant give a distinct look.
  - Other UI changes:
    - `SearchBar`: `type="search"` (tests now query `searchbox`); `UnitsSelect` extracted inside the file.
    - `SavedLocationItem`: icon-only Remove and Refresh with `aria-label` and `title`, Remove before Refresh in DOM and visual order (tested); a visually hidden `<output>`; a dimmed card plus a spinning icon while loading, with `prefers-reduced-motion` respected.
    - `WeatherCard`: a two-row grid that keeps DOM order; the time is now `Intl.DateTimeFormat('en-GB')` with date and time, and the test builds the timestamp with the local `Date` constructor, so it passes in any time zone (coach checked with `TZ=America/Los_Angeles`).
    - `CrashButton`: `danger`, "Test: simulate a crash", moved into the header.
  - New behavior: `handleSave` in `WeatherPage` calls `actions.add` and then sets `query: ''` with a new `requestId`, so the search result disappears after Save while the input keeps its text. The test checks the city in the list, no result or Save in the search section, the input value, and that no new request is sent.
  - Coach review: lint, format and `tsc` are clean; 178/178 tests pass with no stderr; coverage is 99.2% statements and 97.7% branches.
- **Options considered:** Review points: (1) clearing the result after Save is a new behavior, and it is done through the hook's empty-query → `idle` path, which the student earlier called "silently hides the current result". Justification asked. (2) Nit: the focus color `#f59e0b` on white is about 2:1, below the 3:1 non-text contrast for a focus indicator (WCAG 2.2, 1.4.11). (3) Nit: `[...].filter(Boolean).join(' ')` is repeated three times.
- **Decision & justification:** Pending: the student's reason for (1).
- **Concepts explained:** —
- **TODO:** Answer (1); optionally (2)–(3); commit; then deploy.
- **Update (same day):** (1) In the student's words: why it disappears: "otherwise the same card hangs both in the results and in the saved list." Why this way: "honestly, it's a weak spot. If after Save the user wants the same city in other units, they see nothing and must press Search again (the text stays in the field). And the rule 'empty `query` = clear' is known to both: the hook implements it, and `WeatherPage` implicitly relies on it. It would be better for the hook to expose an explicit `clear()`, and for `WeatherPage` to call it without knowing how the hook works inside." Coach laid out the options for the final pick.

## 2026-12-11 — End of session: open decision points

- **Did:** Session ended at the student's request. Done today: Error Boundary design and implementation (outer and two section boundaries, `CrashButton`); the component-test strategy; `SearchBar`, `SearchResult`, `WeatherCard`, `WeatherPage`; `SavedLocations` / `SavedLocationItem`; the styling approach and the styles (178 tests; coverage ~99.2%). Styles, the `Button` variants and `handleSave` are not committed yet. Reconciled the decision points.
- **Options considered:** —
- **Decision & justification:**
  - `useState` vs `useReducer`: decided (`useReducer`), logged 2026-12-08.
  - Custom-hook boundary: decided, logged 2026-12-09.
  - Test strategy: decided for every layer (hooks, persistence, network mocking, components, section isolation, boundary logging).
  - `useEffect` correctness: decided and implemented for both effects.
  - Error Boundary: placement, recovery, logging, trigger and tests decided and implemented today.
  - Styling: decided (global base plus CSS Modules) and implemented.
  - Search result after Save: (a) empty query, as now; (b) an explicit `clear()` from the hook; (c) keep the card and show "Saved". Deferred by student. Revisit at the start of the next session.
  - `useWeatherSearch` data type `NewSavedLocation`: the one-line reason is still owed.
  - Deploy target: Deferred by student. Revisit after the Save question.
- **Concepts explained:** —
- **TODO:** Next session: pick (a)/(b)/(c) for the result after Save; optionally the focus contrast and the class-join helper; commit the styles; deploy (target, Vite `base`, the live link in the PR).

## 2026-12-12 — Search result after Save

- **Did:** Student settled the question deferred yesterday. No code written yet.
- **Options considered:** (a) an empty query, as now (`handleSave` sets `query: ''`, and the hook goes `idle`); (b) an explicit `clear()` from `useWeatherSearch`; (c) keep the card and show "Saved". Criteria: who owns the clearing rule and how much `WeatherPage` knows about the hook's internals; what the user sees right after Save (a duplicate card, nothing, or a marker); the "same city in other units" flow; what changes in the hook and `WeatherPage` tests. Follow-up for (c): which fields make a result "the same" as a saved item (name / coordinates / units; same name for different places; exact float equality; the fields in `NewSavedLocation`).
- **Decision & justification:** (c), the result stays with "Saved ✓". In the student's words: "The user changes units and presses Search the same way, with the same number of clicks. The hook doesn't change. `WeatherPage` computes `isSaved` from `items` and `search`, and it already has both. `SearchResult` gets an `isSaved` prop and stays 'dumb'. The flag is derived, not stored: remove the city from the list and the button turns back into Save by itself." Identity: `id` + `units`, "saved in exactly these units. Then the button in °F is active, and Save overwrites the item, as the `add` rule intends." (Coach checked: `id` is the geocoding id, and `add` replaces by `id` and moves the item to the top.)
- **Concepts explained:** —
- **TODO:** Student implements: `isSaved` in `WeatherPage`; the `isSaved` prop in `SearchResult` (a disabled "Saved ✓" or Save); remove the `query: ''` reset from `handleSave`. Tests, as planned by the student: replace the "disappears" test; `SearchResult`: Save or a disabled "Saved" by the prop; `WeatherPage`: disabled after Save, Save again after Remove, other units give an active Save. Hook tests untouched. Then the coach reviews.

## 2026-12-12 — "Saved ✓" after Save (review)

- **Did:** Student implemented (c).
  - `WeatherPage` derives `isSaved` (same `id` and same `units`) during render and passes it to `SearchResult`; the `query: ''` reset in `handleSave` is gone, and `actions.add` is passed directly.
  - `SearchResult` shows `Save` or a `Saved` button with `aria-disabled="true"` and no handler; the `✓` is `aria-hidden`. Button styles cover `[aria-disabled='true']`.
  - Tests: `SearchResult`: an already saved city shows "Saved", and a click saves nothing. `WeatherPage`: after Save the result stays, "Saved" is unavailable and keeps focus, no new request; Save again after Remove; another saved city in the same units still gives Save; the same city in other units gives Save, and saving replaces the item (one article, `18°C`).
  - Coach review: lint, format and `tsc` are clean; 182/182 tests pass; coverage is 99.18% statements and 97.84% branches (the only uncovered line in `SearchResult` is the `assertNever` default).
- **Options considered:** —
- **Decision & justification:** — (implements the decision logged above). On the coach's focus question, the student answered in code: `aria-disabled` instead of `disabled`, covered by `toHaveFocus`.
- **Concepts explained:** —
- **TODO:** Explain-back: why the focus stays on the button when the ternary switches between two `<Button>` elements. Then the `NewSavedLocation` reason, the optional nits, commit, deploy.
- **Update (same day):** Explain-back, in the student's words: "When reconciling, React compares the elements at the same position by type. Both branches of the ternary give `Button` → `<button>` there, so React updates the props of the existing DOM button (removes `onClick`, adds `aria-disabled`, changes the text), and the focus stays on it. If one branch were wrapped in `<span>`, the type at that position would change. React would remove the old button and create a new one, the focus would go to `body`, and `toHaveFocus()` would fail." Coach clarified: nothing fails before that line. `getByRole` after the click finds the new button and its `aria-disabled` check passes, so exactly the `toHaveFocus` assertion goes red.

## 2026-12-12 — `useWeatherSearch`: why `success.data` is `NewSavedLocation`

- **Did:** Closed the reason owed since 2026-12-10. No code changed.
- **Options considered:** Reuse `NewSavedLocation` or a separate search type (for example `SearchResultData`). Criteria: what Save does with the result; what `onSave={actions.add}` and `isSaved` gain from a shared type; what changes when the search gets a field the saved city doesn't need.
- **Decision & justification:** Reuse `NewSavedLocation`. In the student's words: "Save stores the result as is. The shared type gave `onSave={actions.add}` without an adapter function, and `isSaved` compares `id` and `units` of the same fields without any mapping. If the search gets an extra field, it needs its own type `SearchResultData extends NewSavedLocation`. Then `onSave={actions.add}` still compiles (TypeScript allows extra fields when such an object is passed), but `add`, through `...action.location`, would carry that field into the list and localStorage. So `WeatherPage` would have to bring back a `handleSave` that explicitly picks the `NewSavedLocation` fields before `actions.add`."
- **Concepts explained:** Coach confirmed: excess-property checks apply only to fresh object literals, so a subtype passes silently, and the spread copies whatever is there at runtime.
- **TODO:** Optional nits (focus contrast, the class-join helper); commit; deploy.

## 2026-12-12 — Focus contrast & `classNames` helper (review)

- **Did:** Student fixed both optional nits from 2026-12-11.
  - `--color-focus` changed from `#f59e0b` to `#b45309`. Coach measured contrast: 5.02:1 on `--color-surface` (#fff) and about 4.7:1 on `--color-bg` (#f5f7fa). The outline has `outline-offset: 2px`, so it sits against the page background, not the button fill. This meets the 3:1 non-text contrast (WCAG 2.2, 1.4.11).
  - `src/utils/classNames.ts`: `classNames(...names)` joins with spaces and skips `false`, `null`, `undefined` and `''`; used in `Button` and twice in `SavedLocationItem`. Two unit tests.
  - Coach review: lint, format and `tsc` are clean; 184/184 tests pass; coverage is 99.19% statements and 97.84% branches.
- **Options considered:** Fix both / fix one / leave as is (with a reason).
- **Decision & justification:** Fixed both. The student gave no separate reason; these were the coach's review nits, so none is owed.
- **Concepts explained:** —
- **TODO:** Commit (the student decides how to split it); deploy.

## 2026-12-12 — Commit plan

- **Did:** Planned how to commit the uncommitted work (styles and CSS Modules, `Button` variants and icons, "Saved ✓", `classNames`, focus color, log). The student commits it.
- **Options considered:** The student's first plan was four commits by type (`feat` / `style` / `test` / `docs`). Criterion raised by the coach: every commit must build and pass the tests on its own (checkout, `git bisect`). In that split the `feat` commit imports `*.module.css` / `index.css` that arrive only in the `style` commit, and the behavior changes (`searchbox`, "Saved") arrive before their tests. The pre-commit hook runs only the harness check, lint and format, so it would not catch this. Alternatives: regroup by meaning so each commit is green, or one commit.
- **Decision & justification:** One commit. Reason: pending (asked).
- **Concepts explained:** An atomic, green commit; why splitting by file extension breaks this.
- **TODO:** The student commits; then deploy.
- **Update (same day):** The student committed as three commits instead of one: `2773bf3` `feat:` (code together with its CSS Modules, `index.css`, icons and `classNames`), `f3b0aa1` `test:` (the updated and new tests), `6241d14` `docs:` (this log). The CSS imports now arrive in the same commit as the code that uses them, so every commit builds. At `2773bf3` the old tests still query `textbox` and expect the result to disappear after Save, so `pnpm test` is red until `f3b0aa1`; this is the same `feat` → `test` order as the earlier history. Reason for the split: not given.

## 2026-12-12 — Favicon

- **Did:** The student noticed there is no favicon (no `<link rel="icon">`, no `public/`; the browser requests `/favicon.ico` and gets a 404). Chose the approach; no code yet.
- **Options considered:** (a) an SVG file in `public/` + `<link rel="icon" href="/favicon.svg">`; (b) an inline data-URI SVG/emoji in `href`; (c) a classic `favicon.ico`/PNG in `public/`. Criteria: correct path when the app is served under a sub-path (Vite `base`); a clean console (no 404); how many files and formats to maintain; visibility on light and dark tabs. Reading: Vite docs → Static Asset Handling → The `public` Directory; Shared Options → `base`.
- **Decision & justification:** (a). In the student's words: "SVG in `public`, Vite will add `base` itself at build time."
- **Concepts explained:** —
- **TODO:** The student adds `public/favicon.svg` and the `<link>`; check `dist/index.html` after `pnpm build` (with a non-root `base` once deploy is chosen). Then deploy.
- **Update (same day):** Implemented: `public/favicon.svg` (a sun behind a cloud, `viewBox="0 0 32 32"`) and `<link rel="icon" type="image/svg+xml" href="/favicon.svg">` in `index.html`. The student's check: with a temporary `base: '/test/'`, `pnpm build` gave `href="/test/favicon.svg"`, and the file was copied to the root of `dist/`; `base` was reverted afterwards. This confirms the justification.
