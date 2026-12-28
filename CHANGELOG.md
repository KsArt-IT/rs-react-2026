# Decision log — Mini-shop (Task 3)

## 2026-12-23 — State library: Zustand

- **Did:** Chose the global store library and agreed on the order of work. No feature code yet.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions, immutability, DevTools/persistence, testing and store reset, pairing with the Task 4 query library. Reading: `docs/state-management.md`; the student asked for a short summary instead of the full reading list and got the core concepts plus the same counter example in both libraries.
- **Decision & justification:** Zustand. In the student's words:
  - «Глобальное состояние небольшое, у нас товары и корзина, будет достаточно store с несколькими действиями, без Provider, reducers и dispatch.»
  - «Корзину нужно хранить в `localStorage`, у нас Middleware `persist` входит в Zustand, а в Redux Toolkit сохранение пришлось бы писать самому.»
  - «Подписка через селекторы позволяет перерисовывать только компоненты, которые используют изменившуюся часть состояния.»
  - Accepted downsides: «Нет встроенного Immer, обновлять состояние только через `set`»; «Структура не задана, необходимо разделять логику товаров и корзины»; «Store глобальный, поэтому в тестах необходимо сбрасывать его состояние.»
  - Rejected Redux Toolkit: «единая структура кода, встроенный Immer и DevTools без настройки, это важнее в большом приложении с командой, чем в мини-магазине.»
- **Concepts explained:** Store, action, selector. Clarified that Zustand has an optional `immer` middleware (the `immer` package is installed separately), and that Redux also supports selective subscriptions through `useSelector`.
- **TODO:** Install `zustand`; decide the store shape; decide which part of the state `persist` saves.

## 2026-12-23 — Cart item shape: product reference

- **Did:** Decided what a cart item looks like. No feature code yet.
- **Options considered:** Reference (`productId` + quantity) vs a copy of the product + quantity. Criteria: what the summary shows after a reload while products are loading, what happens when a price changes, what data the total needs. Reading: react.dev "Choosing the State Structure".
- **Decision & justification:** Reference, `{ productId, quantity }`. In the student's words: «Один источник правды, цена и название хранятся только в списке товаров, поэтому не могут разойтись с корзиной. Меньше данных в localStorage.»
  - Accepted trade-offs: after a reload the quantity is visible at once, but names and the total wait for products; the total needs both the cart and the products.
  - UI states: products not loaded — «Загрузка…»; loading failed — error message and a retry button; product no longer in the list — not displayed.
- **Concepts explained:** Single source of truth; derived data (total, item count) vs stored data.
- **TODO:** Decide one store or two; decide how the item count treats a product that is no longer in the list.

## 2026-12-23 — Store structure: two stores

- **Did:** Decided how to split products and cart. No feature code yet.
- **Options considered:** One store (optionally built from slices) vs two stores. Criteria: how a component gets the data for the total, what `persist` / `partialize` must be configured to save, what tests have to reset. Reading: Zustand "Slices Pattern".
- **Decision & justification:** Two stores, one for products and one for the cart. In the student's words: «товары приходят с сервера и не сохраняются, а корзину создает пользователь, и она сохраняется, у данных разный источник и срок жизни, поэтому граница между ними естественная, цена за это - дополнительно подсчет суммы.»
  - Student's comparison: the total is easier with one store; persistence and cart tests are simpler with two.
- **Concepts explained:** `persist` wraps a whole store; `partialize` selects the saved fields.
- **TODO:** Student writes the cart types and cart store; decide where the total is calculated.

## 2026-12-23 — Cart store implemented

- **Did:** The student wrote `src/store/cartStore.ts`: `CartItem` and `CartState` types, `addItem`, `removeItem`, `changeQuantity`. Reviewed; lint, format and build pass.
- **Options considered:** The student was asked to settle two edge cases before coding: adding a product already in the cart, and changing the quantity to 0 or less.
- **Decision & justification:** Chosen in code: adding an existing product increases its quantity by 1; a quantity of 0 or less removes the item. Unresolved (not student's call) — the reasons were not asked for.
- **Concepts explained:** Immutable array updates with spread, `filter` and `map`; why a new reference matters for subscriptions.
- **TODO:** Unit testing strategy for the store; guard against non-integer or `NaN` quantity if a free-text input is used.

## 2026-12-23 — Unit testing strategy: store and components

- **Did:** Decided how to unit-test the cart. No tests yet.
- **Options considered:** Directly through the store, through components, or a mix. Criteria: how fast a failure points to the cause, what breaks when markup or store fields change, which cases suit each level. Reading: Zustand "Testing".
- **Decision & justification:** Mix. In the student's words: «правила корзины проверяю напрямую через стор, где ошибку легко найти и верстка не мешает, а через компоненты - что кнопки и экран правильно связаны со стором.»
- **Concepts explained:** Reading and resetting a store outside React with `getState`, `setState` and `getInitialState`.
- **TODO:** Student writes the cart store tests; component tests follow once the components exist.

## 2026-12-23 — Cart store unit tests

- **Did:** The student wrote `src/store/cartStore.test.ts` (11 tests): adding, repeated adding, removing, changing quantity, quantity 0 and below, a product that is not in the cart, no mutation of previous items, unchanged references for other items. Reviewed; tests, lint, format and type check pass.
- **Options considered:** Follows the logged testing strategy (store rules tested directly through the store).
- **Decision & justification:** Covered by the "Unit testing strategy" entry.
- **Concepts explained:** Resetting a global store in `beforeEach`; re-reading state after an action; `toEqual` vs `toBe`; breaking the code on purpose to check a test.
- **TODO:** Choose the product data source; student writes the products store.

## 2026-12-23 — End of session: open decisions

- **Did:** Finished the cart store and its unit tests. Stopped for the day.
- **Product data source (FakeStore API vs local `products.json`):** Deferred by student — options and criteria presented, to be decided next session.
- **Cart persistence:** `persist` middleware was named in the "State library" entry; which part of the state to save is Unresolved (not student's call) — not reached yet.
- **Context vs store, router, E2E scope and structure:** Unresolved (not student's call) — not reached yet.
- **TODO:** Start the next session with the product data source, then the products store.

## 2026-12-24 — Product data source: FakeStore API

- **Did:** Chose where the products come from and agreed on the plan for the products store. No feature code yet.
- **Options considered:** FakeStore API vs local `products.json`. Criteria: when loading and error states occur, what the deployed app shows if the source is unavailable, what tests have to replace, who defines the `Product` shape. Reading: fakestoreapi.com, `docs/TASK.md`.
- **Decision & justification:** FakeStore API. In the student's words: «Загрузка и ошибки - настоящие, "Загрузка…" и повтор действительно нужны».
  - Accepted downsides: «надёжность зависит от чужого сервера и если он недоступен при проверке, товаров не будет»; «Для тестов ответ нужно подменять».
  - Rejected `products.json`: it «работает всегда, пока доступен сам сайт», but with `import` there are no loading or error states at all, and with `fetch` they are the same as with the API.
- **Concepts explained:** None this step.
- **TODO:** Student describes the `Product` type; choose the shape of the loading state; student writes the products store and its tests.

## 2026-12-24 — Product type

- **Did:** The student described `Product` (`id`, `title`, `price`, `image`) in `src/store/productsStore.ts`. Reviewed against a real API response; lint, format and type check pass.
- **Options considered:** The student was asked which response fields the product list and the cart need, and which field `productId` is compared with.
- **Decision & justification:** Only the four fields. In the student's words: «id, title, price, image и для списка товаров и для корзины, остальные не нужны.» The cart finds a product with `products.find((p) => p.id === item.productId)`, both are `number`.
- **Concepts explained:** An interface describes the expected response and is not checked at runtime; fields left out of the type still arrive in the data.
- **TODO:** Choose the shape of the loading state; then the student writes the store.

## 2026-12-24 — Loading state shape: one status field

- **Did:** Chose how the products store describes loading. No store code yet.
- **Options considered:** Separate fields (`isLoading`, `error`) vs one status field. Criteria: which value combinations are possible and meaningful, how "before the first request" differs from "loaded, but empty", what changes on retry, where the error text lives. Reading: react.dev "Choosing the State Structure".
- **Decision & justification:** One field, `'idle' | 'loading' | 'success' | 'error'`. In the student's words:
  - «у status четыре значения, и каждое имеет один смысл.»
  - «С отдельными полями этот момент и "загрузились, но товаров ноль" выглядят одинаково: false, null, []. Со статусом это idle и success с пустым списком.»
  - Retry: with separate fields, forgetting to clear `error` leaves the old error on screen; «Статус, меняется одно поле, status: 'loading', и ошибка исчезает сама.»
  - Error text is not stored: «Пользователю поможет понятное "Не удалось загрузить товары" и кнопка повтора, текст живет в компоненте.»
- **Concepts explained:** Avoiding contradictory state; union types.
- **TODO:** Student writes the products store, then its tests.

## 2026-12-24 — Products store implemented

- **Did:** The student wrote the store in `src/store/productsStore.ts`: `products`, `status`, `loadProducts`, plus `fetchProducts` and the `isProduct` type guard. Reviewed; lint, format, existing tests and build pass. The store has no tests of its own yet.
- **Options considered:** The student was asked to think through a 404/500 response, a network failure, two calls in a row, and how to avoid spreading `any` from `response.json()`.
- **Decision & justification:** Chosen in code: a non-OK response, a network failure and an unexpected response shape all lead to `error`; a call while `loading` is ignored; only the four needed fields are stored. The student traced a 500 followed by a successful retry: «idle > loading > error > loading > success». Unresolved (not student's call) — reasons for the runtime check and for rejecting the whole list because of one invalid product were not asked for before the code was written.
- **Concepts explained:** Async actions in Zustand; `get` for reading current state inside an action; `fetch` does not reject on HTTP errors.
- **TODO:** Student explains the "one invalid product" behaviour; choose how to replace the API in unit tests; student writes the products store tests.

## 2026-12-24 — Invalid products are skipped

- **Did:** The student changed `fetchProducts`: products that fail `isProduct` are filtered out instead of failing the whole list. A response that is not an array still leads to `error`. Reviewed; lint, format, existing tests and build pass.
- **Options considered:** The student was asked what the user sees when one of 20 products has an invalid `price`, and whether that behaviour suits them.
- **Decision & justification:** Skip only the invalid products: «не показывать только сломанные товары.» Reason: «чтобы пользователь увидел остальные товары иначе пользователь их может никогда не увидеть.»
- **Concepts explained:** TypeScript infers the type predicate for `(item) => isProduct(item)`, so `filter` returns `Product[]`; if every product is invalid, the result is `success` with an empty list.
- **TODO:** Choose how to replace the API in unit tests; student writes the products store tests.

## 2026-12-24 — Replacing the API in unit tests: `vi.stubGlobal`

- **Did:** Chose how unit tests replace the products API. No tests yet.
- **Options considered:** Replacing `fetch` with Vitest vs MSW. Criteria: how to simulate success, a 500 response and a network failure; what breaks if `fetch` is replaced with another way to request; setup and dependencies; what to reset between tests. Reading: Vitest "Mocking Requests", `vi.stubGlobal`.
- **Decision & justification:** `fetch` replaced through `vi.stubGlobal`. In the student's words: «ничего ставить не нужно, хватает нескольких строк в файле теста.»
  - Accepted downside: «Замена fetch на другой способ - тесты сломаются.»
  - Cases: success — `Response.json([...])`; 500 — `Response.json(null, { status: 500 })`; network failure — a rejected promise with `TypeError`.
  - Reset between tests: `fetchMock.mockReset()` and `vi.unstubAllGlobals()`.
- **Concepts explained:** A `Response` body can be read only once, so one object cannot serve two calls.
- **TODO:** Student writes `src/store/productsStore.test.ts`.

## 2026-12-24 — Products store unit tests

- **Did:** The student wrote `src/store/productsStore.test.ts` (13 tests): status path on success, retry after an error, HTTP 500, network failure, a response that is not an array, skipped invalid products, an empty list, a repeated call while loading, only the needed fields stored. The student also changed `fetchProducts`: if the response has products but all are invalid, the status is `error`. Reviewed; all 25 tests, lint, format and type check pass; coverage is 100%.
- **Options considered:** Follows the logged testing strategy and the `vi.stubGlobal` decision. The student had been told that a list with only invalid products gave `success` with an empty list.
- **Decision & justification:** Testing is covered by the earlier entries. "All products invalid means `error`" was chosen in code; Unresolved (not student's call) — the reason was not asked for.
- **Concepts explained:** Checking a test by breaking the code: with the `response.ok` check removed (in a separate copy), only the HTTP 500 test fails.
- **Student's explanation:** Why the retry test still passes without the `response.ok` check: «null не массив, throw попал в тот же catch, и статус оказался правильным, но по другой причине, стор не хранит причину ошибки, поэтому по статусу эти случаи не различить.»
- **TODO:** Student sketches the components for the product list, then writes them.

## 2026-12-24 — Component sketch: product list and cart summary

- **Did:** The student sketched the components and their data sources. No component code yet.
- **Options considered:** The student was asked which component starts loading, what each status shows, who subscribes to what, and whether the card shows the quantity in the cart. Reading: react.dev "Thinking in React", Zustand introduction.
- **Decision & justification:** In the student's plan:
  - `App` starts `loadProducts` once in `useEffect`; `ProductList` reads `status`, `products`, `loadProducts`; `ProductCard` gets the product through props and reads `addItem`; `CartSummary` reads `items`, `products`, `status`.
  - Screen: `idle` and `loading` — «Загрузка…»; `error` — «Не удалось загрузить товары» and «Повторить»; `success` — cards, or «Товаров нет» for an empty list.
  - Re-renders when a product is added: only `CartSummary`. `ProductCard` does not: «Она подписана только на addItem, а ссылка на действие не меняется.»
  - The card has only a button: «Количество покажет сводка, она же подтвердит, что товар добавлен.»
- **Concepts explained:** Subscribing through a selector vs reading the whole store.
- **TODO:** Student writes `ProductCard`, `ProductList` and `App`. Before the cart summary, revisit `removeMissingItems` from the sketch: it differs from the earlier "not displayed" decision for products missing from the list.

## 2026-12-24 — Product list components implemented

- **Did:** The student wrote `ProductCard`, `ProductList` and `App` with tests for all three (10 new or rewritten tests, replacing the smoke test). Reviewed; all 35 tests, lint, format and build pass; coverage is 100%.
- **Options considered:** Follows the logged component sketch. The student was asked to think through selectors, image `alt`, distinguishable buttons, list markup, price format and replacing the request in the `App` test.
- **Decision & justification:** Structure and subscriptions are covered by the sketch entry. Chosen in code: interface text in English, an empty `alt` because the title is next to the image, a button label that includes the product title, prices in USD through `Intl.NumberFormat`.
- **Concepts explained:** A `Profiler` test shows that adding a product to the cart re-renders neither the list nor the cards.
- **Student's explanation:** Why StrictMode sends only one request: «потому что второй вызов застаёт статус loading и сразу выходит.» The assistant added what a call after `success` does: it sends a new request.
- **TODO:** Cart summary: choose where the total is calculated, then settle `removeMissingItems`.

## 2026-12-24 — End of session: open decisions

- **Did:** Finished the products store, `ProductCard`, `ProductList` and `App` with unit tests. Stopped for the day.
- **Where the total and item count are calculated (in `CartSummary`, a pure function, or a custom hook), and whether the count includes a product missing from the list:** Deferred by student — options and criteria presented, to be decided next session.
- **`removeMissingItems` (remove missing products from the cart or only hide them):** Unresolved (not student's call) — flagged, not discussed yet.
- **Cart persistence (which part of the state to save), Context vs store, router, E2E scope and structure:** Unresolved (not student's call) — not reached yet.
- **TODO:** Start the next session with where the total is calculated, then `removeMissingItems`, then the cart summary.

## 2026-12-25 — Cart totals: pure function `getCartTotals`

- **Did:** Chose where the total and the item count are calculated. No code yet.
- **Options considered:** Inside `CartSummary` vs a pure function vs a custom hook. Criteria: how to test the calculation, who else needs the numbers, whether subscriptions are visible in the component, where the "product missing from the list" rule lives. Reading: react.dev "Choosing the State Structure", "Reusing Logic with Custom Hooks".
- **Decision & justification:** A pure function `getCartTotals(items, products)` called by `CartSummary`. In the student's words:
  - «Функция сначала отбрасывает товары, которых нет в списке, а затем считает и количество, и сумму по оставшимся, так числа не разойдутся.»
  - «Тест расчёта - два массива на вход, результат на выход.» Other consumers can call the same function.
  - Subscriptions are visible: «селекторы остаются в компоненте»; «Правило о пропавшем товаре - в одном месте.»
  - This also settles the open question about the count: a product missing from the list is not counted.
- **Concepts explained:** Derived data is calculated, not stored.
- **TODO:** Decide on `removeMissingItems`; then the student writes `getCartTotals` with tests and `CartSummary`.

## 2026-12-25 — Products missing from the list: hide, do not remove

- **Did:** Decided what happens to a cart entry whose product is not in the loaded list. No code yet.
- **Options considered:** Only hide the entry vs remove it from `items` with `removeMissingItems`. Criteria: a product that is gone for good, a one-time invalid product, an empty `[]` response by mistake, amount of code and who calls the removal.
- **Decision & justification:** Only hide. In the student's words: «при разовом сбое API (сломанная цена или []) товары вернутся в корзину сами, removeMissingItems и его вызов в App не нужны».
  - Accepted downside: «запись об исчезнувшем товаре останется в localStorage незаметной.»
  - Replaces `removeMissingItems` from the 2026-12-24 component sketch.
- **Concepts explained:** None this step.
- **TODO:** Student writes `getCartTotals` with tests, then `CartSummary`.

## 2026-12-25 — `getCartTotals` implemented

- **Did:** The student wrote `src/store/getCartTotals.ts` and its 5 tests: empty cart, several products, a product missing from the list, an empty product list, fractional prices. Reviewed; all 40 tests, lint, format and type check pass; coverage is 100%.
- **Options considered:** Follows the "Cart totals" and "hide, do not remove" decisions. The student was asked what the function should return and who joins cart items with products.
- **Decision & justification:** Returns `lines`, `quantity` and `total` together. In the student's words: «у них общий первый шаг, найти товар для каждого элемента корзины и отбросить пропавшие, функция делает это один раз, поэтому строки, счетчик и сумма всегда согласованы, а с тремя отдельными функциями правило пришлось бы повторять.»
- **Concepts explained:** Floating-point sums and `toBeCloseTo`; why a function that returns a new object should not be called inside a Zustand selector.
- **TODO:** Decide what `CartSummary` shows while products are not loaded: the "Cart item shape" entry says the quantity is visible at once, but `getCartTotals` returns 0 for an empty product list. Then the student writes `CartSummary`.

## 2026-12-25 — Cart summary while products are not loaded

- **Did:** Decided what `CartSummary` shows before the products are loaded and after a loading error. No code yet.
- **Options considered:** The count taken directly from `items` vs no numbers until the products are loaded. Criteria: what a user with a non-empty cart sees, whether the number can jump after loading, whether the counting rule stays in one place, what an empty cart shows.
- **Decision & justification:** The count from `items`. In the student's words: «при loading и error человек сразу видит свои 3 штуки, а пустая корзина честно показывает "Cart is empty"».
  - Accepted downsides: «второе место подсчета и редкий скачок числа (3 → 2), если товар пропал из списка.»
  - Confirms the 2026-12-23 decision that the quantity is visible at once.
- **Concepts explained:** None this step.
- **TODO:** Student writes `CartSummary` with tests and gives a one-line reason for the quantity control (buttons or a number input).

## 2026-12-25 — Cart summary implemented

- **Did:** The student wrote `CartSummary` and `CartRow`, moved the price format to `src/utils/formatPrice.ts`, placed the summary in `App` above the product list, and added tests (14 new). Reviewed; all 54 tests, lint, format and build pass; coverage is 100%.
- **Options considered:** Quantity control: "−" / "+" buttons vs a number input. Criteria: what reaches the store when the field is cleared, how easy it is to set 10 units, what "−" does at 1.
- **Decision & justification:** «кнопки "−" и "+" с отдельной "Remove".» Reason: «потому что из них в стор не попадут ни NaN, ни случайный 0 от очищенного поля, минус 10 штук - это 10 нажатий.» Chosen in code: "−" at 1 removes the product; if all products in the cart are missing from the list, the summary shows "Cart is empty"; the total shows "Loading…" or "unavailable" until the products are loaded.
- **Concepts explained:** A live region (`<output>`) has to stay in the DOM while its text changes; the student covered this with a test.
- **TODO:** Cart persistence: which part of the state `persist` saves. The 2026-12-23 TODO about guarding against a `NaN` quantity is closed: there is no free-text input.

## 2026-12-25 — Cart persistence: `partialize` with `items` only

- **Did:** Decided which part of the cart store `persist` saves. No code yet.
- **Options considered:** The whole state vs selected fields through `partialize`. Criteria: what `JSON.stringify` does with actions, what happens to a future UI field such as `isOpen`, whether the saved data is visible in the code, extra code. Reading: Zustand "Persisting store data".
- **Decision & justification:** `partialize` with `items`. In the student's words: «сейчас результат тот же (кроме items в сторе только функции, а JSON.stringify их отбрасывает: {"a":1}), но за одну строку из кода видно, что сохраняется, и будущий isOpen не попадёт в localStorage, иначе корзина после перезагрузки открывалась бы сама.»
- **Concepts explained:** `JSON.stringify` drops functions.
- **TODO:** Decide what happens when the saved data is damaged; then the student adds `persist` with tests.

## 2026-12-25 — Damaged saved cart: validate through `merge`

- **Did:** Decided what happens when the data in `localStorage` is damaged. No code yet.
- **Options considered:** Trust the saved data vs validate it on load through the `merge` option. Criteria: what `items: null` does to `CartSummary` and whether a reload helps, what a quantity saved as a string does to the count, how likely this is and what the protection costs, what to do with one bad entry among good ones.
- **Decision & justification:** «Проверять при загрузке через merge, плохие записи отбрасывать». Reason (given on 2026-12-26): «localStorage хранится у пользователя, и его содержимое может оказаться любым: его правят в DevTools, портят расширения, или там остаются данные старой версии магазина. TypeScript здесь не поможет: типы проверяются при сборке, а эти данные приходят во время работы.»
- **Concepts explained:** `persist` handles invalid JSON itself (the cart stays empty), but valid JSON of the wrong shape gets into the store unchecked.
- **TODO:** One-line reason for validating; student adds `persist` with `partialize` and `merge`, and tests.

## 2026-12-25 — Cart persistence implemented

- **Did:** The student wrapped the cart store in `persist` with `partialize` and `merge`, added the `isCartItem` type guard and `getSavedItems`, and wrote 12 new tests: saving, only `items` saved, restoring, changing the cart after restoring, damaged data, six kinds of invalid entries. Reviewed; all 66 tests, lint, format and build pass; coverage is 100%.
- **Options considered:** Follows the `partialize` and `merge` decisions.
- **Decision & justification:** Covered by the earlier entries; the reason for validating saved data is still owed. Chosen in code: a quantity must be a positive integer, otherwise the entry is dropped.
- **Concepts explained:** `merge` receives `unknown` and must keep the actions from the current state; imitating a page reload with `persist.rehydrate()`.
- **TODO:** Context vs store rationale (theme vs cart), then the theme.

## 2026-12-25 — End of session: open decisions

- **Did:** Finished the cart totals, the cart summary and cart persistence with unit tests. Stopped for the day.
- **Context vs store rationale (theme vs cart, Feature 6):** Deferred by student — criteria and reading presented, to be written next session.
- **Reason for validating the saved cart:** the choice is made and implemented; the one-line reason is still owed.
- **Router, E2E scope and structure:** Unresolved (not student's call) — not reached yet.
- **TODO:** Start the next session with the Context vs store rationale, then the theme. Later: keyboard focus after "Retry" and "Remove", styles, deployment.

## 2026-12-26 — Context vs store rationale: theme in Context, cart in the store

- **Did:** The student wrote the rationale for Feature 6. No theme code yet.
- **Options considered:** Context vs store for each value. Criteria: how often it changes, who reads it, who needs only a part of it, what happens when every reader re-renders. Reading: `docs/context-api.md`, react.dev "Passing Data Deeply with Context".
- **Decision & justification:** Theme in Context, cart in the store. In the student's words:
  - «Тема меняется редко, по нажатию на переключатель, и значение у нее одно и маленькое, брать из него часть незачем. При смене темы весь интерфейс и так должен выглядеть иначе, поэтому перерисовка всех, кто ее читает, не проблема, и встроенного Context достаточно.»
  - «Корзина меняется при каждом нажатии, а разным компонентам нужны разные ее части: сводке - items, карточке - только addItem. У Context нет подписки на часть значения, поэтому, если бы items и addItem лежали в одном Context, каждое "Add to cart" перерисовывало бы все 20 карточек, хотя на них ничего не изменилось.»
  - «В сторе карточка подписана через селектор только на addItem, ссылка на который не меняется, поэтому обновляется одна сводка.»
- **Concepts explained:** Context has no selective subscription: every component that reads the value re-renders when it changes.
- **TODO:** Choose the starting theme and whether the choice is saved; then the student writes the theme context.

## 2026-12-26 — Theme: starting value, saving and applying

- **Did:** Decided how the theme starts, is saved and is applied. No code yet.
- **Options considered:** Always light vs the system setting vs a saved choice with a fallback. Criteria: what the task requires, what users see on the first visit and after a reload, what tests have to replace, an unknown saved value, when the starting value is known. Reading: react.dev `useState`.
- **Decision & justification:** A saved choice, and if there is none, the system setting (`prefers-color-scheme`). In the student's words: «задание этого не требует, но после перезагрузки корзина останется, а тема сбросится будет странно.»
  - Data in Context: only `theme` (`'light' | 'dark'`). `localStorage` key: `rs-mini-shop-theme`.
  - Applying: «через useEffect ставит атрибут data-theme на <html>, а цвета меняет CSS через переменные.»
  - Accepted downside: «Атрибут появляется после первого рендера, поэтому при темной теме возможна короткая светлая вспышка.»
- **Concepts explained:** Lazy initial state in `useState`.
- **TODO:** Student writes the theme context, the switch and tests.

## 2026-12-26 — Theme implemented

- **Did:** The student wrote `ThemeContext` with `useTheme`, `ThemeProvider`, `ThemeToggle` and the light and dark colours in `src/index.css`, and placed the switch in the page header. 10 new tests: starting from the system and from the saved theme, an unknown saved value, nothing saved before a choice, switching, saving, an error outside the provider, the switch inside `App`. Reviewed; all 76 tests, lint, format and build pass; coverage is 100%.
- **Options considered:** Follows the Context vs store rationale and the theme decision. The student was asked how the button reaches the switching function, when to save, and how a screen reader learns the current theme.
- **Decision & justification:** Chosen in code: Context holds `theme` and `toggleTheme`; the theme is saved in `toggleTheme`, not in the effect; the switch is a checkbox labelled "Dark theme". Why on click: «клик означает выбор человека, а эффект срабатывает и без него, сразу при первом показе страницы»; with saving in the effect «системная тема учлась бы один раз, при первом заходе, а дальше магазин перестал бы за ней следить.»
- **Concepts explained:** `color-scheme` for standard browser controls; a stable Context value through `useMemo`.
- **TODO:** Router decision.

## 2026-12-26 — Router: React Router, declarative mode

- **Did:** Chose the router and the pages. No code yet.
- **Options considered:** React Router vs TanStack Router vs no router. Criteria: what "persists across navigation" requires and how to show it, which pages appear, setup cost and prior knowledge, refreshing a nested address on the deployed site, the library pairing in Task 4. Reading: `docs/router.md`, TanStack Router overview.
- **Decision & justification:** «React Router в декларативном режиме, товары на /, корзина на /cart.» Reason: «React Router уже знаком по прошлому заданию.»
- **Concepts explained:** None this step.
- **TODO:** One-line reason for React Router; decide what the summary shows on every page and what the `/cart` page shows; then the student adds the routes.

## 2026-12-26 — Small summary on every page, full cart on `/cart`

- **Did:** Decided what the summary and the cart page show. No code yet.
- **Options considered:** Small summary and full page vs full summary everywhere vs full summary hidden on `/cart`. Criteria: Feature 4 on both pages, repeated content and screen reader regions, space above the products, what has to be reworked, who calls `getCartTotals`.
- **Decision & justification:** Small summary, full page. In the student's words:
  - «счетчик и сумма в шапке на обеих страницах»; «строки только на /cart, счетчик и сумма только в сводке.»
  - «сводка занимает две короткие строки, сколько бы товаров ни было. Полная с 10 позициями отодвинула бы товары вниз.»
  - The regions have different names: «Cart summary» and the heading «Cart».
  - `getCartTotals` is called by both: «сводка берет quantity и total, страница lines. Правило о пропавших товарах общее, поэтому данные не разойдутся.»
- **Concepts explained:** None this step.
- **TODO:** Student adds the routes, `CartPage`, the smaller `CartSummary` and tests. The reason for React Router is still owed.

## 2026-12-26 — Routes and cart page implemented

- **Did:** The student added React Router: `BrowserRouter` in `main.tsx`, routes `/`, `/cart` and a "Page not found" page in `App`, a navigation menu, `ProductsPage`, `CartPage` and the shared `ProductsError`. `CartSummary` now shows only the count and the total and sits in the header outside `Routes`. Tests moved or added: the cart row buttons on `CartPage`, the summary surviving navigation, one request to the API while navigating, an unknown address. Reviewed; all 83 tests, lint, format and build pass; coverage is 100%.
- **Options considered:** Follows the router and the "small summary, full page" decisions.
- **Decision & justification:** Covered by the earlier entries. The reason for React Router was asked for again and is still owed. Chosen in code: an empty cart on `/cart` links back to the products; an error on `/cart` has the same retry button as the product list.
- **Concepts explained:** Components outside `Routes` are not unmounted on navigation; `MemoryRouter` opens any address in tests.
- **TODO:** The two owed reasons (React Router, validating the saved cart) are now given and added to their entries. Next: the E2E scope and structure.

## 2026-12-26 — End of session: open decisions

- **Did:** Finished the Context vs store rationale, the theme, the routes and the cart page with unit tests. Stopped for the day.
- **E2E scope (which journeys beyond the required ones):** Deferred by student — candidates and criteria presented, to be decided next session.
- **E2E network (stubbed or real API) and structure of the specs:** Unresolved (not student's call) — not reached yet.
- **TODO:** Start the next session with the E2E scope, then the network and the structure. Later: keyboard focus after "Retry" and "Remove", styles, deployment (including refreshing `/cart` on the deployed site).

## 2026-12-27 — E2E scope: five journeys

- **Did:** Chose the journeys for the Playwright specs. No specs yet.
- **Options considered:** The four required journeys plus five candidates: reload, removing a product, API error and retry, opening `/cart` directly, an unknown address. Criteria: what is not real in the unit test, how bad a failure is for the buyer, what a slow E2E test adds. Reading: Playwright "Best Practices".
- **Decision & justification:** In the student's words:
  - Add a product: «Это главный путь покупателя и если он сломан, магазин бесполезен»; includes a repeated click, different products and the total.
  - Change the quantity: «Проверяет связь двух частей, кнопки стоят на /cart, а счётчик и сумма - в шапке.»
  - The cart survives navigation: «Прямо закрывает требование Feature 4.»
  - The cart survives a reload on `/cart`: «В unit-тесте мы сами вызываем rehydrate() в том же процессе, здесь браузер действительно выгружает страницу, и приложение стартует с нуля, память пуста, корзину можно взять только из localStorage.»
  - Switch the theme: «проверить, что фон действительно изменился, перезагрузить и проверить ещё раз.»
  - Not chosen: removing a product, API error and retry, an unknown address. They are covered by unit tests; the student did not comment on leaving them out.
- **Concepts explained:** None this step.
- **TODO:** Decide whether E2E stubs the API or uses the real one, then the structure of the specs.

## 2026-12-27 — E2E network: the API is stubbed with `page.route`

- **Did:** Decided where the E2E specs get the products. No specs yet.
- **Options considered:** Stub the API vs the real API vs a mix with one test against the real API. Criteria: how the test knows the prices, what happens in CI when FakeStore is unavailable, what a stub does not notice, images from another server. Reading: Playwright "Mock APIs", "Best Practices".
- **Decision & justification:** `page.route` in all tests. In the student's words: «E2E должны проверять мой код, а не чужой сервер.»
  - «Цены, с подменой их задает сам тест.»
  - «CI, с подменой красный тест говорит о проблеме в коде.»
  - Images: «в подмене поставлю картинку прямо в данных, без сети.»
- **Concepts explained:** The cost of a stub: if the real API changes its format, the specs stay green, while the app shows an error because `isProduct` rejects every product.
- **TODO:** Decide the structure of the specs; then the student writes them.

## 2026-12-27 — E2E structure: small helpers, two files, a fixture for the API

- **Did:** Decided how the Playwright specs are organised. No specs yet.
- **Options considered:** Inline locators vs a page object vs small helper functions; one file vs files by topic; the API stub in `beforeEach`, a helper or a fixture. Criteria: how often a locator repeats, how many places change with a label, whether a test reads clearly, how not to forget the stub, a clean `localStorage`. Reading: Playwright "Page object models", "Fixtures", "Isolation".
- **Decision & justification:** Small helpers for repeated actions, `cart.spec.ts` and `theme.spec.ts`, the stub in `e2e/fixtures.ts`. In the student's words:
  - «"Add to cart" нужен в 4 тестах из 5, сводка тоже в 4, ссылка "Cart" в 3»; a changed label means one edit.
  - «addToCart(page, 'Backpack') и openCart(page) ясны без перехода в другой файл»; «Page object для пяти тестов лишний.»
  - «по имени файла сразу видно, что сломалось. Помощники лежат в cart.spec.ts: теме они не нужны.»
  - Clean storage: «ничего делать не нужно, Playwright дает каждому тесту новый контекст браузера со своим хранилищем.»
- **Concepts explained:** None this step.
- **TODO:** Student writes `e2e/fixtures.ts`, `cart.spec.ts` and `theme.spec.ts` and replaces the starter `example.spec.ts`.

## 2026-12-27 — E2E specs implemented

- **Did:** The student wrote `e2e/fixtures.ts`, `e2e/cart.spec.ts` (4 tests) and `e2e/theme.spec.ts` (1 test), removed the starter `example.spec.ts` and added `e2e` to the type check in `tsconfig.json`. Reviewed; all 5 E2E tests pass headlessly against the built app; 83 unit tests, lint, format and type check pass.
- **Options considered:** Follows the E2E scope, network and structure decisions.
- **Decision & justification:** Covered by the earlier entries. Chosen in code: the API stub is an automatic fixture that also counts requests, so the navigation test checks that products are loaded once; the system theme is fixed with `emulateMedia`.
- **Concepts explained:** Automatic fixtures; assertions that wait on their own.
- **Student's explanation:** Why the expected total is a ready string: «готовая строка - это ответ, полученный независимо от кода»; «Если тест считает так же, как приложение, он сравнивает код с самим собой, и общая ошибка есть с обеих сторон.»
- **TODO:** Styles, then deployment. Keyboard focus after "Retry" and "Remove", suggested earlier by the assistant, is dropped from the plan: moving focus needs `element.focus()`, and the task allows direct DOM access only for the theme attribute. It stays a known limitation.

## 2026-12-27 — Layout: the whole header is sticky

- **Did:** Decided what stays on screen while scrolling. No styles yet.
- **Options considered:** The whole header sticky vs only the summary (at the top or in a corner). Criteria: height on a phone, what the buyer needs at hand, covering the "Add to cart" buttons, how `sticky` depends on the parent. Reading: MDN `position`.
- **Decision & justification:** The whole header, compact, two rows on a phone. In the student's words:
  - At hand while scrolling: «количество, сумма и переход в корзину.»
  - «блок в углу закрывал бы кнопки "Add to cart" под собой.»
  - «сводка внутри <header> прилипала бы только в его пределах, шапка уезжает, и сводка вместе с ней.»
  - Expected height: about 90–100 px on a phone and 60 px on a wide screen, to be measured.
- **Concepts explained:** `scroll-padding-top` keeps a focused element from hiding under a sticky header.
- **TODO:** Student writes the styles in CSS Modules; then deployment.

## 2026-12-27 — Styles implemented

- **Did:** The student wrote the styles in CSS Modules: a sticky header, a grid of product cards, cart rows, the menu, colours for both themes. Reviewed in a real browser at 320, 375 and 1280 px in both themes: the header is 92 px high on a phone and 64 px on a wide screen, and its height does not change when the first product is added; no horizontal scrolling; a focused button in the list does not hide under the header; buttons are at least 40 px. All 83 unit tests, 5 E2E tests, lint and format pass.
- **Options considered:** Follows the sticky header decision.
- **Decision & justification:** Covered by the layout entry. Chosen in code: the header stops being sticky on screens lower than 30rem.
- **Concepts explained:** None this step.
- **TODO:** After scrolling the product list and opening a long cart, the page stays scrolled down. The student decides whether to fix it; then deployment.

## 2026-12-27 — Scroll position on navigation: known limitation

- **Did:** Decided what to do about a long cart opening scrolled down after the product list was scrolled. No code changed.
- **Options considered:** Leave it vs `window.scrollTo` on a `pathname` change vs `<ScrollRestoration />` (needs a data router). Criteria: how often a buyer meets it, what the "Back" button should do, the rule about direct DOM access, how much to change.
- **Decision & justification:** Leave it as a known limitation. In the student's words: «переделывать немного, но рисковать не будем, оставим как ограничение.»
- **Concepts explained:** In a single-page app the browser keeps the scroll position because the document does not change.
- **TODO:** Deployment and the Pull Request.

## 2026-12-27 — Refreshing `/cart` on the deployed site: open problem

- **Did:** Checked the build under the deployment sub-path: navigation works. Found that refreshing `/cart` on GitHub Pages would open `404.html`, which is a copy of the routing task app. No code changed.
- **Options considered:** `HashRouter`, a copy of `index.html` for `/cart`, a shared `404.html` in `main`, a known limitation.
- **Decision & justification:** Unresolved (not student's call) — the student objected that the problem was reported too late. During the router decision the assistant only asked what happens on refresh and postponed the topic until deployment; it did not say that the page would break and did not check the deployment workflow.
- **Concepts explained:** GitHub Pages looks for a real file at each address and knows nothing about client-side routes.
- **TODO:** Student chooses the fix before the push.

## 2026-12-27 — Address format: `HashRouter`

- **Did:** The student replaced `BrowserRouter` with `HashRouter` in `main.tsx`, removed `basename` and updated the address check in `e2e/cart.spec.ts`. Reviewed on a local server that behaves like GitHub Pages (a sub-path and 404 for missing files): moving to the cart, refreshing `/#/cart`, "Back", opening `/#/cart` directly and an unknown address after `#` all work.
- **Options considered:** `HashRouter` vs a copy of `index.html` for `/cart` vs a shared `404.html` in `main` vs a known limitation. Criteria: what F5 on the cart shows, what has to change, an unknown address, use in later tasks. Reading: React Router `HashRouter`, GitHub Pages custom 404.
- **Decision & justification:** «выбираю /#/cart». Reason: «HashRouter проще всего, не нужно менять сборку.» Closes the open problem in the previous entry.
- **Concepts explained:** The browser does not send the part after `#` to the server, so the server always returns `index.html`.
- **TODO:** Commit, push, check CI and the deployed site, open the Pull Request into `state-management`.

## 2026-12-27 — Deployed

- **Did:** The student pushed the branch; CI and the deployment passed. Live: https://ksart-it.github.io/rs-react-2026/state-management/. Checked on the live site in a browser: adding a product, moving to the cart, refreshing `/#/cart` (the cart and the total stay), the theme after a refresh, no console errors.
- **Options considered:** None this step.
- **Decision & justification:** None this step.
- **Concepts explained:** None this step.
- **TODO:** Open the Pull Request into `state-management` with the live link.

## 2026-12-27 — Decision points reviewed before the Pull Request

- **Did:** Compared the log with the decision points of the task.
- **Settled, with the student's reasons:** state library, store shape, Context vs store, cart persistence, router, unit testing strategy, E2E scope, network and structure.
- **Reasons never asked for — Unresolved (not student's call):** a quantity of 0 or less removes the item; the runtime check of the products response; `error` when every product in the response is invalid.
- **Known limitations:** a long cart opens scrolled down after the product list was scrolled; keyboard focus is lost after "Retry" and "Remove"; a dark theme may flash light on load.
- **TODO:** Open the Pull Request into `state-management`.
