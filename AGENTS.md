# Money Manager - Project guide for agents

> Last updated: 2026-12-14
> Status: functional local-first base, verified, with browser/device persistence.
> Maintenance: whenever code, configuration, UI, behavior, or scope changes,
> update this document in the same change.

## 1. What this project is

Money Manager is a mobile-first personal finance app built with Quasar 2, Vue 3
(`<script setup lang="ts">`), TypeScript, and Vite. It lets users review an
all-time balance, inspect income and expenses by month, add categorized
transactions, create new categories (with an icon), and delete transactions.

Transactions and categories are stored locally in `localStorage` (browser and
Capacitor WebView/APK) so data persists across reloads/restarts until browser or
app storage is cleared. There is no backend, authentication, or remote sync.

The month selector defaults to the current month of the device, filters the
Income/Expenses cards and the Activity list, and never changes the all-time
balance.

## 2. Tech stack

- Quasar 2.36 and `@quasar/app-vite` 3.
- Vue 3.5 with the Composition API and `<script setup lang="ts">`.
- TypeScript 6 with `vue-tsc`.
- Vue Router 5 in `hash` mode.
- Formatting and linting with `oxfmt` and `oxlint` (no classic ESLint or Prettier).
- No Pinia, Vuex, Tailwind, shadcn/ui, or external state libraries.
- No test framework configured.
- Material Icons and Roboto font provided by Quasar.

## 3. Current state

Implemented and working:

- Clean header with the `Money Manager` title and a compact personal badge. The
  side drawer was removed; navigation is scroll-based on the single page.
- Theme-aware inline SVG app logo (`APP_LOGO_SVG` in `src/constants/logo.ts`)
  rendered in the page heading without a framing border, adapting its palette
  for both light and dark modes via CSS custom properties.
- Floating action button (plus icon) in the bottom-right corner. It expands into
  two actions: `New transaction` and `Add category`.
- Quick form to add income or expenses, inside a `New transaction` modal opened
  from the floating action menu. The form is no longer an inline panel on the
  page.
- All-time total balance card aligned with the same surface/border/icon system as other summary components. It no longer lists income/expenses under a separator.
- Month selector (previous/next arrows and a month pill) on the right side of the page header, level with the "Overview" eyebrow. It defaults to the current device month; the month menu is only expandable when more than one month has transactions, otherwise the pill is static. A styled "This month" chip appears when another month is selected.
- Compact **Income** and **Expenses** cards that show totals for the selected month with semantic colors.
- Modern date picker (Quasar QDate in a popup) compatible with browser, Android, and iOS/Capacitor.
- Category selector filtered by transaction type (Income/Expense categories are separate).
- **Add category** action in the floating action menu opens a dialog to create a category.
- Category creation includes type selection, name, and a selectable SVG icon from an expanded in-app catalog of 46 consistent 24x24 icons.
- Category is required when adding a transaction.
- Month totals derived from transactions and cached per month; `balance` stays all-time.
- Activity list expanded by default with a full-width `Hide activity` toggle to collapse it, sorted newest to oldest, paginated at 10 rows per page with `Load more`. The open/closed choice is respected when the selected month changes; only pagination resets.
- Activity rows include category icon, category, date, type, and delete support.
- Deleting a transaction requires a second confirmation: the delete icon opens a
  dialog with a preview of the transaction, a warning that the action cannot be
  undone, and `Cancel` / `Delete transaction` actions. Nothing is removed until
  `Delete transaction` is pressed.
- Adding a transaction jumps the month selector to the transaction month.
- Initial sample data seeded inside the current month (used when no valid local data exists).
- Local persistence for categories and transactions in `localStorage` with a v2 schema.
- Currency, date, and month formatting with `Intl` and the `en-US` locale.
- Empty state for the list, add/remove transitions, and a balance micro-animation.
- UI note indicating local data is erased if browser/app storage is cleared.
- `ErrorNotFound` page kept for unknown routes.
- Design tokens centralized in `src/css/app.scss`.
- Unused Quasar template files have been removed.

Verification expected to pass:

```bash
npm run lint
npm run typecheck
npm run build
```

## 4. Relevant structure

```text
src/
  App.vue
  boot/.gitkeep
  components/ActivityPanel.vue
  components/CategoryDialog.vue
  components/DeleteTransactionDialog.vue
  components/TransactionDialog.vue
  composables/useCategoryDialog.ts
  composables/useMoneyManager.ts
  composables/useTransactionDialog.ts
  constants/categoryIcons.ts
  constants/logo.ts
  css/app.scss
  css/components/activity-panel.scss
  css/components/category-dialog.scss
  css/components/delete-transaction-dialog.scss
  css/components/transaction-dialog.scss
  css/layouts/main-layout.scss
  css/pages/index-page.scss
  css/primitives.scss
  css/quasar.variables.scss
  layouts/MainLayout.vue
  pages/ErrorNotFound.vue
  pages/IndexPage.vue
  router/index.js
  router/routes.js
  types/transaction.ts
  utils/date.ts
  utils/format.ts
```

The old `EssentialLink.vue`, `SecondPage.vue`, `useTasks.ts`, `types/task.ts`,
and the default vertical logo no longer exist.

## 5. Architecture and data flow

- `useMoneyManager.ts` keeps shared state at module level.
- State includes `transactions`, `categories`, and computed `totalIncome`,
  `totalExpenses`, and `balance` (all-time).
- `transactions` is the single canonical list, kept sorted by `date` descending
  with `id` descending as tie-breaker. New transactions are inserted at the
  correct position instead of sorting the whole list.
- `transactionsByMonth` is a derived `Map<'YYYY-MM', Transaction[]>` (references
  only, no duplicated records), so month filtering is O(1).
- `monthlyTotals` is a derived `Map<'YYYY-MM', { income, expense }>` with totals
  rounded to two decimals; `getMonthTotals(monthKey)` and
  `getTransactionsByMonth(monthKey)` expose them.
- `transactionMonths` lists only the months that have transactions, newest
  first. `availableMonths` adds the current device month, newest first, and
  feeds the month menu, which is rendered only when more than one month has
  transactions.
- Categories are scoped by type (`income` or `expense`) and exposed as
  `incomeCategories`, `expenseCategories`, and `getCategoriesByType(...)`.
- `addCategory(name, type, icon)` normalizes names, prevents case-insensitive
  duplicates within the same type, validates icon IDs, and persists the result.
- Category SVG icons are defined in-app in `src/constants/categoryIcons.ts` (46
  icons on a 24x24 grid, no external icon fetch/package). Each category stores
  an `icon` id, and `getCategoryIcon` falls back explicitly to `'other'`.
- The app logo SVG is defined in `src/constants/logo.ts` (`APP_LOGO_SVG`) and
  rendered inline in `IndexPage.vue` via `v-html`, using `--logo-*` CSS custom
  properties in `src/css/pages/index-page.scss` so it adapts to light and dark
  modes without an outer border or background box.
- Transactions reference a category through `categoryId`; name and icon are
  resolved from the category list through `getCategoryName(id)` and
  `getCategoryIconId(id)`. Missing categories fall back to "Uncategorized" and
  the `other` icon.
- `totalIncome` is the sum of all transactions with `type: 'income'`.
- `totalExpenses` is the sum of all transactions with `type: 'expense'`.
- `balance` is `totalIncome - totalExpenses` and is independent of the month
  filter.
- Amounts are rounded to two decimals. `formatSignedCurrency(amount, type)` in
  `src/utils/format.ts` renders the `+`/`-` prefixed amount used by the activity
  list and the delete preview.
- Transaction and category IDs are numeric and auto-incremental.
- `addTransaction`, `addIncome`, `addExpense`, `removeTransaction`,
  `addCategory`, `getCategoriesByType`, `getCategoryById`, `getCategoryName`,
  `getCategoryIconId`, `getTransactionsByMonth`, `getMonthTotals`,
  `transactionMonths`, and `availableMonths` are the composable's public API.
- `useCategoryDialog.ts` holds shared UI state for opening the category dialog from the floating action menu.
- `useTransactionDialog.ts` holds the quick-entry state shared by the dialog and
  the page: the `draft` (type, title, amount, categoryId, date), `parsedAmount`,
  `isDraftValid`, `categoryOptions`, `selectedCategory`, the open state, and the
  category sync that runs when the type changes. `submitTransaction()` adds the
  transaction, resets the form, closes the dialog, and returns the created month
  key (or `null` when the draft is invalid).
- `IndexPage.vue` is now an orchestrator: it owns the selected month, the month
  menu, the floating action state, the all-time balance and the monthly summary
  cards, plus the pending-delete transaction. It renders `ActivityPanel` and the
  three dialogs, and switches the selected month when a transaction is created.
- `ActivityPanel.vue` renders the activity panel for a given `monthKey` and its
  transaction list. It owns the collapse state, the 10-rows pagination, and
  resets pagination when the month changes; it emits `delete` with the selected
  transaction.
- `TransactionDialog.vue` owns the `New transaction` modal markup and form. It
  emits `created(monthKey)` after a successful submit.
- `CategoryDialog.vue` owns the `Add category` modal, its validation copy and
  the icon picker. When the created type matches the draft type it preselects
  the new category in the transaction draft.
- `DeleteTransactionDialog.vue` owns the confirmation modal. It receives the
  pending `transaction` prop and emits `close` / `confirm`; nothing is removed
  until the page handles `confirm`.
- `MainLayout.vue` is a header-only shell: app bar, title, personal badge, and
  the router view. It has no drawer and no page actions.

### Dates and time zones

- `Transaction.date` is a calendar day stored as epoch milliseconds anchored to
  UTC midnight (`Date.UTC(year, monthIndex, day)`), not an instant and not a
  local-midnight timestamp.
- User input and "today"/"current month" come from the device clock using local
  getters (`getFullYear`, `getMonth`, `getDate`).
- Stored epochs are read with UTC getters (`getUTCFullYear`, `getUTCMonth`,
  `getUTCDate`) and formatted with `timeZone: 'UTC'`, so a day never shifts
  across time zones or daylight saving time.
- The Quasar date picker and the form keep `YYYY-MM-DD` strings and convert to
  epoch only when saving. There is no time-of-day component.
- `src/utils/date.ts` centralizes conversions: `todayISO`, `todayEpoch`,
  `isoToEpoch`, `epochToISO`, `normalizeEpochDay`, `monthKeyFromEpoch`,
  `currentMonthKey`, `shiftMonthKey`, `monthKeyToEpoch`, and
  `epochInCurrentMonth`.

### Persistence

- Storage keys: `mm.categories.v2` and `mm.transactions.v2`.
- On startup, stored JSON is loaded and validated.
- If stored data is missing/invalid, defaults are seeded and saved.
- Category/transaction records are normalized (including icon IDs) before use.
- Legacy `mm.categories.v1` and `mm.transactions.v1` keys are removed on startup.
  The v2 change is a clean start; v1 data is intentionally not migrated.
- Changes to categories/transactions are saved automatically.
- Storage read/write errors are handled safely (the app remains usable in memory).
- Local data is device/browser specific and is erased if storage is cleared.

### Domain model

```ts
type TransactionType = 'income' | 'expense'

interface Category {
  id: number
  name: string
  type: TransactionType
  icon: string
}

interface Transaction {
  id: number
  title: string
  amount: number
  type: TransactionType
  categoryId: number
  date: number // calendar day as epoch ms anchored to UTC midnight
}

interface MonthTotals {
  income: number
  expense: number
}
```

Code identifiers, UI copy, comments, and documentation are written in English.

## 6. Project commands

```bash
npm run dev        # Quasar development server
npm run build      # Production SPA build
npm run lint       # oxfmt (writes) + oxlint --fix
npm run lint:check # Verification without writing changes
npm run typecheck  # vue-tsc --noEmit
```

Before completing a task, run at least:

```bash
npm run lint
npm run typecheck
npm run build
```

## 7. Steerings

These requirements remain the source of truth for the current scope:

1. **Clean and adapt `MainLayout.vue`**
  - [x] Remove EssentialLinks, the `Quasar App` title, and the Quasar version.
  - [x] Clean, modern header with the `Money Manager` title.
  - [x] Side drawer removed; the layout is a header-only shell.
  - [x] Floating action menu in the page holds the two create actions.

2. **Types and in-memory logic**
- [x] Create `src/types/transaction.ts` with the `Transaction` interface.
  - [x] Create `src/composables/useMoneyManager.ts` with `totalIncome`,
         `totalExpenses`, `balance`, and a reactive transactions list.
- [x] Include sample data.
- [x] Include functions to add income, add expense, and remove a transaction.

3. **Main interface in `IndexPage.vue`**
- [x] Modern, clean mobile UI with clear visual hierarchy.
  - [x] Cards with soft corners, good spacing, and differentiated colors.
  - [x] Highlighted summary with the Total balance.
  - [x] Two compact cards for Income and Expenses.
  - [x] Quick form to record in-memory transactions.
  - [x] Immediate update of all three values.
  - [x] Activity list with delete option.

4. **Cleanup and quality**
- [x] No unused files from the default template.
  - [x] No TypeScript or lint errors.

5. **English-only language**
- [x] Code identifiers, UI copy, documentation, and **all code comments**
         must be written in English.

6. **Keep the project state document current**
- [x] Every change to code, configuration, UI, behavior, or scope must update
         this `AGENTS.md` in the same change.

7. **UI component workflow**
- [x] Build/refactor UI components using the skill in `.agents/skills/` that
         applies to the requested component task (confirm the exact skill name
         when the request is ambiguous). Applied: `taste-design` for the
         category selector/button/dialog UI pass.

8. **Date-first storage and month views**
- [x] Store each transaction by calendar day (epoch anchored to UTC midnight)
         and reference its category through `categoryId`.
- [x] Keep a derived month index and per-month totals without duplicating data.
- [x] All-time balance card with no income/expenses footer.
- [x] Month selector defaulting to the current month of the device.
- [x] Income/Expenses cards filtered by the selected month.
- [x] Activity list filtered by the selected month, expanded by default
         with a full-width `Hide activity` toggle, sorted newest first, and
         paginated at 10 rows per page.
- [x] Month switcher on the right of the page header, with its dropdown only
         when more than one month has transactions.

## 8. What an agent can do

Without extra confirmation, within the current scope:

- Improve styling, spacing, accessibility, copy, and responsiveness.
- Refactor UI while preserving the `useMoneyManager` public API behavior.
- Add form validation and visual feedback.
- Add fields to the form if the type, composable, and UI are updated together.
- Add new values derived from `transactions`.
- Add tests if a test framework is introduced and configured.
- Update this documentation and the verification commands.
- Fix calculation, formatting, persistence, or interaction bugs.

Changes that require explicit user confirmation:

- Backend/API, authentication, multi-user support, accounts, or synchronization.
- New production dependencies.
- Switching away from Quasar/Vue or to another UI kit.
- Changing currency, locale, or the data model incompatibly.
- Turning the app into a multi-page app with real child routes.

## 9. What an agent must not do

- Do not add a backend, API, authentication, or remote sync without an explicit request.
- Do not introduce Pinia, Vuex, Tailwind, shadcn/ui, or another design system.
- Do not reintroduce template content, links, logos, or pages from Quasar.
- Do not modify `.agents/skills/` or any skill resources.
- Do not edit `node_modules/`, `.quasar/`, `dist/`, or generated files.
- Do not remove or change `Transaction`/`Category` semantics without updating consumers.
- Do not invent metrics, real financial data, or user information.
- Do not change the calendar-day epoch representation, its UTC anchoring, or the
  local/UTC getter split without migrating data and UI.
- Do not use `new Date('YYYY-MM-DD')`, `toISOString()`, or local/UTC getters
  interchangeably for calendar dates; use `src/utils/date.ts`.
- Do not run `git commit`, `git push`, or create PRs unless explicitly requested.
- Do not use emojis in the UI or documentation unless explicitly requested.
- Do not write comments or documentation in Spanish; the project is English-only.
- Do not leave `AGENTS.md` stale after a change.
- Do not break `lint`, `typecheck`, or `build`.

## 10. Code and design conventions

- Keep components in PascalCase and composables prefixed with `use`.
- Use `<script setup lang="ts">` in Vue components.
- Avoid `any`; prefer explicit types and discriminated unions.
- Keep business logic out of templates.
- Write comments only when needed, and always in English.
- Use the `--mm-*` CSS tokens defined in `src/css/app.scss`.
- Component styles do not live in the `.vue` files. Page, layout and component
  styles go in `src/css/pages/<page>.scss`, `src/css/layouts/<layout>.scss` and
  `src/css/components/<component>.scss`, and are pulled into the SFC with a
  single `<style scoped lang="scss" src="..."></style>` reference, so scoping
  and `:deep()` for Quasar internals keep working.
- Classes reused by more than one component (`.eyebrow`, `.field`,
  `.type-switch*`, `.category-icon*`, `.tx-item__icon`, `.tx-item__amount`) live
  in `src/css/primitives.scss`. It is loaded globally from `quasar.config.js`,
  so it uses plain selectors without `:deep()`. `app.scss` holds only design
  tokens and base styles.
- Neutral palette with a teal accent; green for income and red for expenses.
- Do not use pure black or neon gradients.
- Mobile-first: no horizontal scroll, comfortable touch targets, and a
  max-width content shell.
- Respect `prefers-reduced-motion`.
- UI copy and documentation are written in English.

### Design skills

The project skills live in `.agents/skills/`, not `.opencode/skills/`.
For UI component creation/refactor tasks, use the relevant component skill from
`.agents/skills/` (this project includes `shadcn-ui`; confirm the intended one
when multiple component skills could apply). The visual reference applied is
`taste-design`; `design-md` can be used to document the design system. Skills
are read-only for product tasks.

## 11. Technical debt and possible next steps

- Add unit tests for the composable, date helpers, month filtering, category validation, and form validations.
- Evaluate real routes for Income and Expenses if separate views are needed.
- Allow choosing currency/locale instead of fixing `en-US` and `$`.
- Convert router `.js` files to `.ts` for full consistency.
- Visually adapt `ErrorNotFound.vue` to the current design system.
- Add transaction editing, category management (rename/delete), or category colors when scope requires it.
- Consider a year jump or direct month picker if the month menu grows long.
- Document a future v3 migration path if the persisted schema changes again.

## 12. Recent history

- 2026-12-11: Built the product base: clean layout, drawer, in-memory finance
  composable, quick form, summary, list, currency/date formatting, design tokens,
  and default template cleanup.
- 2026-12-11: Moved the whole project to English (UI, identifiers, docs, locale)
  and added the rules for English-only comments and keeping this document current.
- 2026-12-11: Added category selection (separate for income/expense), category
  creation from the form, required category validation, localStorage persistence
  for categories/transactions, and a UI warning that clearing storage erases data.
- 2026-12-11: Added an explicit "Add category" button/dialog, in-app SVG icon
  catalog for categories, category icons in selector/list, and updated steering
  to use `.agents/skills/` component skills for UI component work.
- 2026-12-11: Replaced native date input with a Quasar popup date picker for
  cross-platform consistency and aligned the Total balance card with the rest of
  the component design system.
- 2026-12-11: Moved "Add category" action to the drawer menu (shared dialog state)
  and fixed outlined field borders so the date field no longer appears dashed.
- 2026-12-11: Refactored transactions to a date-first v2 schema (`date` as a
  calendar-day epoch and `categoryId`), added month filtering for Income,
  Expenses, and Activity, made the balance all-time without the income/expenses
  footer, and collapsed Activity by default with date-desc pagination.
- 2026-12-11: Moved the month switcher to the right side of the page header,
  level with the "Overview" eyebrow; hid its dropdown when only one month has
  transactions and restyled the "This month" chip.
- 2026-12-11: Made the Activity panel expanded by default with a full-width
  collapse toggle; changing the month only resets pagination and keeps the
  open/closed state.
- 2026-12-14: Added a delete confirmation dialog with a transaction preview so
  removing a transaction requires a second, explicit confirmation.
- 2026-12-14: Moved the quick entry form out of the page into a `New transaction`
  modal opened by a bottom-right floating action button with a plus icon.
- 2026-12-14: Removed the side drawer; the floating action button now expands
  into `New transaction` and `Add category` actions, and the local-storage note
  moved to the page footer.
- 2026-12-14: Moved every `IndexPage.vue` style rule (~1050 lines) out of the
  SFC into `src/css/pages/index-page.scss`, referenced with
  `<style scoped lang="scss" src="../css/pages/index-page.scss">`, and grouped
  the file in labeled sections (shell, heading, balance, month switcher,
  summary, activity, FAB/form, dialogs, transitions, responsive). `scoped` and
  `:deep()` are preserved, so the rendered CSS and the UI are unchanged.
- 2026-12-14: Split the page UI into `ActivityPanel.vue` and the
  `TransactionDialog`, `CategoryDialog` and `DeleteTransactionDialog`
  components; added `useTransactionDialog.ts` for the shared quick-entry state,
  the `getCategoryName`/`getCategoryIconId` helpers and `formatSignedCurrency`;
  moved the `MainLayout` styles to `src/css/layouts/main-layout.scss`; and split
  the page CSS per component with cross-component rules in
  `src/css/primitives.scss`. Verified with lint, typecheck, build and a
  headless-browser smoke test of the FAB, the three dialogs, the activity
  toggle, and the add/delete flows.
- 2026-12-14: Rewrote `README.md` with the current project state, setup and lint
  commands, OpenCode skill installation, and Capacitor debug/release APK build
  instructions.
- 2026-12-14: Redesigned and expanded the in-app category SVG icon catalog in
  `src/constants/categoryIcons.ts` to 46 consistent icons (with an explicit
  `'other'` fallback in `getCategoryIcon`), and moved the page heading logo to a
  theme-aware inline SVG constant (`src/constants/logo.ts`) with light/dark CSS
  tokens and no outer border in `src/css/pages/index-page.scss`.