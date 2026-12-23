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
