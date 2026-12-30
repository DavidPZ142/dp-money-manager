# Money Manager - Project guide for agents

> Last updated: 2026-12-29
> Status: functional local-first base, verified, with full English/Spanish i18n,
> browser/device persistence, multiple accounts, full JSON backup/restore from
> Profile, transaction export (CSV/JSON), and four dashboard views (activity
> list, category spending donut, daily spending curve, six-month trend chart).
> Maintenance: whenever code, configuration, UI, behavior, or scope changes,
> update this document in the same change.
> Internationalization rule: every new UI text, label, placeholder, tooltip,
> `aria-label`, validation message, error message, or feature MUST be added in
> **both English (`src/i18n/en.ts`) and Spanish (`src/i18n/es.ts`)**. Never
> hardcode user-facing copy in components, pages, or utilities. Always read
> strings through `useI18n()` (or `MESSAGES[language.value]` inside plain
> utilities) and keep `en.ts` and `es.ts` in strict key parity (`es` is typed
> as `Messages` derived from `en`, so `vue-tsc` enforces matching keys).

## 1. What this project is

Money Manager is a mobile-first personal finance app built with Quasar 2, Vue 3
(`<script setup lang="ts">`), TypeScript, and Vite. It lets users manage several
accounts, each with its own transaction list, review an all-time balance per
account, inspect income and expenses by month, add categorized transactions,
create new categories (with an icon), delete transactions, switch between an
activity list, a category spending donut, a daily spending line chart, and a
six-month income/expense bar chart, and export transactions to CSV or JSON by
date range and account scope.

Every account has its own transaction list; the default account (`Main account`)
is the one backed by the original `mm.transactions.v2` key. Categories are
shared across all accounts.

Transactions, accounts, and categories are stored locally in `localStorage`
(browser and Capacitor WebView/APK) so data persists across reloads/restarts
until browser or app storage is cleared. There is no backend, authentication,
or remote sync. Exports are generated in memory from local data and downloaded
(web, or Android 10+ directly into `Downloads`) or shared (older Android builds)
as a file.

The month selector defaults to the current month of the device, filters the
Income/Expenses cards and the Activity list for the active account, and never
changes the all-time balance.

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

- Clean header with the compact month selector pill (`MonthSwitcher`,
  previous/next arrows, an always-expandable 12-month grid menu with year
  switcher where months with transactions show a dot indicator and legend, and a
  `This month` reset button both inside the menu and as a header chip when
  another month is selected) on
  the left, plus a circular sun/moon theme toggle button (`useTheme.ts`,
  persisted in `mm.theme.v1`, defaulting to the device `prefers-color-scheme`)
  and a compact profile badge showing the user's selected SVG profile avatar
  icon plus the stored profile name on the right. Tapping the badge opens the
  profile dialog in edit mode. The side drawer was removed; navigation is
  scroll-based on the single page.
- Full light/dark mode support powered by Quasar's `Dark.set()` (`.body--dark`)
  and semantic CSS custom properties in `src/css/app.scss`, covering all
  panels, dialogs, menus, calendars, floating controls, buttons, inputs,
  empty states, `ErrorNotFound`, and charts (including a bright dark-mode
  `CATEGORY_COLORS_DARK` palette in `src/constants/categoryColors.ts`).
- Local user profile (`mm.profile.v1`, `{ name, icon, showCents, showSplashIntro }`) initialized
  empty with the default avatar (`cool`). While the name is missing, a
  persistent onboarding dialog (`ProfileDialog`) blocks the app: it cannot be
  dismissed by ESC, backdrop, or close button, and only the `Get started` action
  becomes available once a non-empty name is entered. Both onboarding and edit
  modes let the user pick from 18 fun custom SVG avatar icons defined in
  `src/constants/profileIcons.ts`, separate from the category icon catalog.
  The badge falls back to `Personal` until a name is saved.
- Theme-aware inline SVG app logo (`AppLogo.vue`, styled in
  `src/css/components/app-logo.scss`, matching `APP_LOGO_SVG` in
  `src/constants/logo.ts`) rendered in the page heading without a framing
  border, adapting its palette for both light and dark modes via CSS custom
  properties. When a new transaction is created via `TransactionDialog`, a
  non-blocking centered overlay (`TransactionLogoOverlay.vue`, styled in
  `src/css/components/transaction-logo-overlay.scss`) appears briefly in the
  middle of the screen after the dialog closes: the mattress flap lifts and an
  alternating coin or bill slides into the mattress for income, or out of it
  for expenses (respecting `prefers-reduced-motion`).
- **Session splash intro video** (`SplashIntro.vue`, styled in
  `src/css/components/splash-intro.scss`, mounted in `src/App.vue`): plays once
  per browser/app session (`sessionStorage` key `mm.splash.seen.v1`), choosing
  the optimized H.264/yuv420p silent intro matching the active theme
  (`src/assets/intro/light-intro.mp4` on `#ffffff` or
  `src/assets/intro/dark-intro.mp4` on `#1c1d20`, 1280×720, ~3s, ~120 KB /
  ~159 KB, paired with first-frame WebP posters
  `light-intro-poster.webp` / `dark-intro-poster.webp` and hidden until
  `loadeddata`/`playing` so Android WebView never flashes a default video
  placeholder). Both video selection (`computed` from `useTheme().isDark`) and
  backdrop styling (`.body--dark .splash-intro`) stay bound to the single
  app theme source of truth. Tapping/clicking anywhere (or pressing `Enter`, `Space`, or `Esc`)
  dismisses it immediately with a smooth fade-out; respects
  `prefers-reduced-motion` and includes `error` / autoplay-rejection / safety
  timeout fallbacks so the app never blocks. Copy lives under `splash.*` in
  `src/i18n/en.ts` and `src/i18n/es.ts`.
- Floating action button (plus icon) in the bottom-right corner (`58×58px`,
  high-contrast `--mm-fab-bg`/`--mm-fab-ink` tokens: teal/white in light mode
  and luminous teal/dark ink in dark mode). When expanded it shows a blurred
  dimmed backdrop scrim (`quick-fab-backdrop`) and six enlarged `external-label`
  circular actions (`58×58px` `.quick-fab__action` buttons with `27px` icons and
  prominent `1rem` pill labels; `52×52px` on `≤400px`) ordered upward from the
  `+` button: `New transaction` / `Nueva transacción`,
  `Recurring transactions` / `Transacciones frecuentes`,
  `Transfer between accounts` / `Transferir entre cuentas`,
  `Manage accounts` / `Administrar cuentas`,
  `Manage categories` / `Administrar categorías`, and
  `Export data` / `Exportar datos`.
- **Transfers between accounts** (`TransferDialog`, backed by
  `useTransferDialog.ts` and `transferBetweenAccounts()` in
  `useMoneyManager.ts`): moves money from one account to another by recording a
  matching `expense` in the source account and `income` in the destination
  account using a `transfer`-icon category (auto-created per type if missing).
  Shows live post-transfer balance previews, a one-tap account swap button,
  optional note, and date picker.
- **Recurring transactions** (`RecurringManagerDialog`, `RecurringDialog`,
  `DeleteRecurringDialog`, backed by `useRecurringTransactions.ts` and
  `mm.recurring.v1`): users can define income or expense rules with description,
  amount, account, category, frequency (`daily`, `weekly` with multi-select
  weekdays, or `monthly` with multi-select days 1–31 clamped to the last day of
  shorter months), local 24h time (`QTime`), and active/paused toggle. A
  scheduler started in `src/App.vue` executes due occurrences automatically
  (on launch, every 30s, and on `visibilitychange` / `focus`), inserting
  transactions into each rule's assigned account with duplicate protection
  (`startAt` / `lastTriggeredAt`) and catch-up safety caps. Recurring rules are
  also included in JSON backups (optional `recurringTransactions` field in v1).
- Quick form to add or edit income or expenses, inside a `New transaction` /
  `Edit transaction` modal opened from the floating action menu, by tapping the
  Income/Expenses summary cards (preselected to that type), or via the edit
  pencil icon on an activity row. Includes an Account selector (preselected to
  the active account, allowing users to record directly into another account or
  move an edited transaction between accounts). The Amount input formats
  thousands with commas as you type (e.g. `1,000`, `1,000,000`). The form is no
  longer an inline panel on the page.
- **Horizontal account strip (`AccountStrip.vue`)** styled as a `.panel` card
  positioned above the `balance-card`: displays every account as a uniform
  one-tap card (`54px` height, `14px` radius) with its icon, name, and all-time
  balance, a matching `+ New account` dashed button at the end, the combined
  total across accounts in the panel header when more than one account exists,
  and a `Manage` button that opens `AccountManagerDialog`.
- **Account manager dialog (`AccountManagerDialog.vue`)**, opened from the FAB
  (`Accounts`) or the `Manage` button on `AccountStrip`: displays the combined
  balance across all accounts, a quick `Transfer` button (when 2+ accounts
  exist), every account with its balance, transaction count, `Active` badge,
  and edit/delete actions, plus a `+ New account` primary button.
- All dashboard card containers (`.panel`, `.balance-card`, `.summary-card`,
  and `.storage-note`) share the same 3px top accent gradient line
  (`linear-gradient(90deg, var(--mm-primary), var(--mm-primary-soft))`) via
  `::before` with `overflow: hidden` so the accent clips cleanly to each
  card's rounded corners.
- All-time total balance card aligned with the same surface/border/icon system as other summary components. It no longer lists income/expenses under a separator or duplicates the account switcher chip, showing the active account name in its caption.
- Multiple accounts: users can switch, create, edit, and delete accounts from `AccountStrip` and `AccountManagerDialog`. The default account (`Main account`, icon `wallet`, id 1) always exists and cannot be deleted, but it can be renamed and re-iconized.
- Deleting an account opens a confirmation dialog with the account preview, its transaction count and all-time balance, a warning that all its transactions will be permanently deleted, and `Cancel` / `Delete account` actions. Nothing is removed until `Delete account` is pressed. Deleting the active account falls back to the default account.
- Creating an account creates its empty transaction list in storage immediately, selects it, and shows the empty state until transactions are added.
- Month selector (`MonthSwitcher.vue`, backed by `useSelectedMonth.ts`) in the
  top app bar on the left side. It defaults to the current device month and
  always opens a 3×4 grid displaying all 12 months of the selected year (with
  year navigation), marking months that have transactions in the active account
  with a dot indicator, tooltip count, and legend. A styled "This month" chip
  appears in the header when another month is selected (icon-only with tooltip
  on narrow screens), and a matching quick-return button appears in the menu
  footer when viewing another month or year.
- Page heading below the header divider displays the inline logo +
  `Money Manager` title (`<h1>`) with the `Overview` eyebrow on the right,
  followed by a full-width complementary copy block (`overview.title` and
  `overview.subtitle` spanning the entire container width).
- Compact **Income** and **Expenses** cards that show totals for the selected month of the active account with semantic colors. Clicking either card opens the transaction dialog preselected to that type.
- Modern date picker (Quasar QDate in a popup) compatible with browser, Android, and iOS/Capacitor.
- Category selector filtered by transaction type (Income/Expense categories are separate), with inline `New category` and `Manage` actions right below it so users can create or edit categories without leaving the transaction draft.
- **Categories** action in the floating action menu opens `CategoryManagerDialog` to browse global categories by type (`Income` / `Expense`), see cross-account transaction usage counts, create a new category, edit an existing one, or delete a category (with reassignment if it is used by transactions; the last remaining category of a type cannot be deleted).
- `CategoryDialog` works in both `create` and `edit` modes: creation includes type selection, name, and a selectable SVG icon from an expanded in-app catalog of 46 consistent 24x24 icons; editing locks the type (`Income`/`Expense` badge), checks for case-insensitive duplicates excluding itself, and disables saving until something changes.
- Category is required when adding a transaction.
- Month totals derived from transactions and cached per month; `balance` stays all-time.
- Activity list expanded by default with a full-width `Hide activity` toggle to collapse it, sorted newest to oldest, paginated at 10 rows per page with `Load more`. The open/closed choice is respected when the selected month changes; only pagination resets.
- Activity rows include category icon, category, date, type, edit (pencil), and delete support.
- Floating dashboard view selector centered at the bottom of the page, next to
  the add FAB: four icon buttons (`receipt_long` Activity, `pie_chart` By
  category, `show_chart` Daily spending, `bar_chart` 6-month trend) inside an
  elevated high-contrast pill (`--mm-float-bg`, `--mm-float-border`,
  `--mm-float-ink`, `--mm-float-active-bg` `#2dd4bf` with `#052e2b` icon,
  `backdrop-filter: blur(14px)`), sized at `48×48px` (`44px` on `≤360px`) with
  `23px` icons so it remains unmistakable over cards in both light and dark
  modes. The selected view is stored in `mm.view.v1` and survives reloads;
  `Activity` is the default. Both the FAB and the view switcher share the
  `--mm-floating-bottom` clearance token (`max(56px, calc(20px + env(safe-area-inset-bottom, 0px)))`)
  so they sit comfortably above Android 3-button navigation bars and device safe
  areas without double-adding insets; their sticky wrappers are click-through.
- **By category** view: SVG donut of the selected month's expenses, with every
  category that has spending sorted from highest to lowest, the month total in
  the center, a legend with category icon, name, amount and percentage, hover
  highlighting, and a 30-color stable palette (one color per category).
- **Daily spending** view: curved expense line for every calendar day of the
  selected month, scaled to a rounded Y axis with horizontal guides, a summary
  strip (total spent, daily average, peak day), small dots on spending days, and
  a soft area fill under the curve. The peak day is highlighted by default; the
  pointer/touch or the left/right arrow keys (Home/End included) move the active
  day, showing a vertical guide, halo dot, floating date/amount readout, and a
  polite live-region summary. It shows an empty state when the month has no
  expenses. The curve uses monotone cubic interpolation so it stays smooth
  without overshooting below zero.
- **6-month trend** view: grouped income (green) and expense (red) bars for the
  selected month plus the five previous months, scaled to the highest value,
  with short month labels, the selected month highlighted, tooltips, a
  period caption, and an empty state when all six months are zero.
- The Activity panel stays mounted when another view is active, so its
  expanded/collapsed state and pagination survive view switches.
- Deleting a transaction requires a second confirmation: the delete icon opens a
  dialog with a preview of the transaction, a warning that the action cannot be
  undone, and `Cancel` / `Delete transaction` actions. Nothing is removed until
  `Delete transaction` is pressed.
- Adding a transaction jumps the month selector to the transaction month.
- **Export data** action in the floating action menu opens the export dialog:
  two format cards (`CSV` default, `JSON`), scope (`This account` default or
  `All accounts`), date-range preset chips (`This month`, `Last month`,
  `Last 3 months`, `This year`, `All time`), and two read-only date fields
  (`Start date` / `End date`) each with its own Quasar date picker popup. The
  default range is the current device month (first to last day). Picking a date
  outside the opposite bound auto-corrects the other date; manual date edits
  clear the preset highlight. `All time` uses the earliest and latest
  transaction of the selected scope.
- The export dialog shows a live summary (transaction count, accounts covered,
  income/expense totals, and the resulting filename). An empty range shows
  `No transactions in this range for the selected scope.` and disables the
  primary action. The last used format is kept for the session; scope and range
  reset to the active account and `This month` each time it opens. If saving or
  downloading fails, the dialog stays open and shows an `Export failed` notice
  with the specific reason(s) from each attempted method; the action shows a
  loading state while the export runs.
- **Share / Save to Drive** (`canShareExport()` and `shareExport()` in
  `src/utils/export.ts`, backed by `ExportPlugin.share()` on Android using
  `FileProvider` + `Intent.ACTION_SEND` with `EXTRA_TITLE` and optional
  localized `chooserTitle`, and Web Share API on supported browsers): available
  as a secondary `Share` button in `ExportDialog` and a full-width
  `Share / Save to Drive` action in `ProfileDialog` (`Data & backup`). The
  default `Export` / `Export data` download and the silent daily auto-backup
  (`00:00`) stay unchanged (`ExportPlugin.save()` -> `Downloads/` on Android
  10+, browser Blob download on Web). On browsers that do not support sharing
  files, the share buttons are hidden automatically.
- Export files: CSV columns `account,title,amount,type,category,date` (UTF-8
  BOM, CRLF, RFC 4180 quoting, chronological ascending), or a flat JSON array of
  `{ account, title, amount, type, category, date }` objects. `date` is
  `YYYY-MM-DD`; `amount` is a positive number and `type` carries the sign.
  Filenames use `<account>_<from>_<to>.<ext>` (spaces/illegal characters become
  `_`); all-account exports use `all_accounts_<from>_<to>.<ext>`.
- No sample data is seeded: every account, including the default one, starts with an empty transaction list.
- Local persistence for accounts, categories, and per-account transactions in `localStorage` with dedicated versioned keys (accounts v1, categories/transactions v2).
- Currency, date, and month formatting with `Intl` and the `en-US` locale.
- Empty state for the list and add/remove transitions in the activity list. The old bottom-right dot pulse was removed when the account switcher replaced it.
- Collapsible UI note card (`storage-note`, collapsed by default) indicating
  local data stays on the device (and is erased if browser/app storage is
  cleared). Expanding it reveals three interactive action chips that open the
  corresponding modals: `CSV / JSON export` (`ExportDialog`), and
  `Manual JSON backup` / `Daily auto-backup (00:00)` (`ProfileDialog` via
  `openProfileBackupSection()`, automatically scrolled to the `Data & backup`
  section).
- **Daily auto-backup (`00:00`)** (`useAutoBackup.ts`, persisted in
  `mm.autoBackup.v1`): optional toggle in `ProfileDialog` (`Data & backup`)
  that checks on launch, every 30s, and on `visibilitychange` / `focus`. When
  enabled and the calendar day rolls over past `00:00`, it generates and
  downloads the full JSON backup once per day (`lastRunDate` prevents duplicate
  downloads and enabling waits until the next midnight).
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
  components/AccountDialog.vue
  components/AccountManagerDialog.vue
  components/AccountStrip.vue
  components/AccountSwitcher.vue
  components/ActivityPanel.vue
  components/AppLogo.vue
  components/CategoryDialog.vue
  components/CategoryManagerDialog.vue
  components/DailySpendingPanel.vue
  components/DeleteAccountDialog.vue
  components/DeleteCategoryDialog.vue
  components/DeleteTransactionDialog.vue
  components/ExportDialog.vue
  components/MonthSwitcher.vue
  components/MonthlyTrendPanel.vue
  components/ProfileDialog.vue
  components/SpendingBreakdownPanel.vue
  components/TransactionDialog.vue
  components/TransactionLogoOverlay.vue
  components/ViewSwitcher.vue
  composables/useAccountDialog.ts
  composables/useActiveView.ts
  composables/useCategoryDialog.ts
  composables/useExportDialog.ts
  composables/useI18n.ts
  composables/useMoneyManager.ts
  composables/useSelectedMonth.ts
  composables/useTheme.ts
  composables/useTransactionDialog.ts
  composables/useUserProfile.ts
  constants/accounts.ts
  constants/categoryColors.ts
  constants/categoryIcons.ts
  constants/logo.ts
  constants/profileIcons.ts
  i18n/en.ts
  i18n/es.ts
  i18n/index.ts
  i18n/types.ts
  css/app.scss
  css/components/account-dialog.scss
  css/components/account-manager-dialog.scss
  css/components/account-strip.scss
  css/components/account-switcher.scss
  css/components/activity-panel.scss
  css/components/app-logo.scss
  css/components/category-dialog.scss
  css/components/category-manager-dialog.scss
  css/components/daily-spending.scss
  css/components/delete-account-dialog.scss
  css/components/delete-category-dialog.scss
  css/components/delete-transaction-dialog.scss
  css/components/export-dialog.scss
  css/components/month-switcher.scss
  css/components/monthly-trend.scss
  css/components/profile-dialog.scss
  css/components/spending-breakdown.scss
  css/components/transaction-dialog.scss
  css/components/transaction-logo-overlay.scss
  css/components/view-switcher.scss
  css/layouts/main-layout.scss
  css/pages/index-page.scss
  css/primitives.scss
  css/quasar.variables.scss
  layouts/MainLayout.vue
  pages/ErrorNotFound.vue
  pages/IndexPage.vue
  router/index.js
  router/routes.js
  types/backup.ts
  types/charts.ts
  types/export.ts
  types/profile.ts
  types/transaction.ts
  utils/backup.ts
  utils/date.ts
  utils/export.ts
  utils/format.ts
mocks/
  money-manager-backup.mock.json
```

The old `EssentialLink.vue`, `SecondPage.vue`, `useTasks.ts`, `types/task.ts`,
and the default vertical logo no longer exist.

## 5. Architecture and data flow

- **Internationalization (i18n)**:
  - All user-facing copy lives in `src/i18n/en.ts` (source of truth) and
    `src/i18n/es.ts` (typed as `Messages`, guaranteeing 100% key parity via
    `vue-tsc`). `src/i18n/types.ts` defines `AppLocale` (`'en' | 'es'`),
    `LOCALE_OPTIONS`, `isValidLocale`, `detectDeviceLocale`, and
    `getIntlLocale` (`'en-US'` / `'es-ES'`).
  - `useI18n()` exposes `locale`, `intlLocale`, `messages`, `localeOptions`,
    `t(key, params?)` (with `{param}` interpolation), `profileIconLabel`,
    `categoryIconLabel`, and `setLocale`.
  - The active language is stored in `mm.profile.v1` (`profile.language`) and
    included in JSON backups. Fresh empty profiles initialize `language` from
    `detectDeviceLocale()` (`es` if `navigator.language` starts with `es`,
    otherwise `en`); legacy stored profiles without `language` default to `en`.
  - `ProfileDialog.vue` renders the language selector in **both** onboarding
    (first run / empty storage) and edit (Settings) modes. Changing the
    language updates the UI, `document.documentElement.lang`, and `Intl`
    formatting immediately.
  - `src/utils/format.ts` caches `Intl.NumberFormat` / `Intl.DateTimeFormat`
    instances per active locale and capitalizes formatted month labels (since
    Spanish `Intl` month names are lowercase).
  - **Rule for future changes**: every new string, label, button, tooltip,
    `aria-label`, empty state, or error message MUST be added in both
    `src/i18n/en.ts` and `src/i18n/es.ts` in the same change.
- `useMoneyManager.ts` keeps shared state at module level.
- State includes `accounts` (id, name, icon), `currentAccountId`, a per-account
  `transactionsByAccount` record, `categories`, and the derived `transactions`
  list of the active account. `currentAccount` resolves the active account and
  falls back to the default account.
- Each account owns a canonical `Transaction[]` sorted by `date` descending with
  `id` descending as tie-breaker. New transactions are inserted at the correct
  position instead of sorting the whole list. Transaction IDs come from one
  global counter (max id across all accounts + 1), so IDs never collide between
  accounts.
- `transactions` is a computed view of the active account's list. Every derived
  index (`totalIncome`, `totalExpenses`, `balance`, `transactionsByMonth`,
  `monthlyTotals`, `transactionMonths`, `availableMonths`) reads it, so totals
  and month views are automatically scoped to the selected account.
- Accounts are never stored on a transaction: the account is implied by which
  list the transaction lives in (`mm.transactions.v2` for the default account,
  `mm.transactions.v2.account.<id>` for every other account).
- Account API: `accounts`, `currentAccountId`, `currentAccount`,
  `getAccountById(id)`, `getAccountTransactions(id)`,
  `getAccountBalance(id)`, `getAccountTransactionCount(id)`,
  `hasAccount(name, exceptId?)`, `selectAccount(id)`, `addAccount(name, icon)`,
  `updateAccount(id, { name, icon })`, and `removeAccount(id)`. Names are
  trimmed, whitespace-collapsed, limited to 24 characters, and unique
  case-insensitively. Icons are validated against the catalog with `wallet` as
  fallback. `removeAccount` rejects the default account, removes its storage
  key, and falls back to the default when the deleted account was active.
  `addAccount` creates the account's empty transaction list key and selects it.
- Categories remain global (shared by all accounts). One category list, one
  `mm.categories.v2` key.
- `transactionsByMonth` is a derived `Map<'YYYY-MM', Transaction[]>` (references
  only, no duplicated records), so month filtering is O(1).
- `monthlyTotals` is a derived `Map<'YYYY-MM', { income, expense }>` with totals
  rounded to two decimals; `getMonthTotals(monthKey)` and
  `getTransactionsByMonth(monthKey)` expose them.
- `transactionMonths` lists only the months that have transactions, newest
  first. `availableMonths` adds the current device month, newest first, and
  feeds the month menu, which is rendered only when more than one month has
  transactions.
- `getExpenseBreakdown(monthKey)` groups the month's expense transactions by
  category (only amounts above zero), resolves the category name and icon,
  sorts from highest to lowest with the category id as tie-breaker, and returns
  the amount plus its share of the month's expenses.
- `getDailySpending(monthKey)` returns one `DailySpendingPoint` (`day`, `date`
  as `YYYY-MM-DD`, `expense`) per calendar day of the month (28–31), including
  zero-spend days. It sums only expense transactions of the active account,
  reads the day with UTC getters (dates are UTC-anchored calendar days), and
  uses `monthBoundsISO` for the month bounds.
- `getMonthlyTrend(endMonthKey, count = 6)` returns `{ monthKey, income,
  expense }` points for the window ending at the selected month, oldest first,
  using `shiftMonthKey` and `monthlyTotals`; months without transactions are
  included as zero.
- `useActiveView.ts` keeps the selected dashboard view (`activity` |
  `categories` | `daily` | `trend`) at module level, validates the stored value
  from `mm.view.v1`, defaults to `activity`, and persists changes. Changing the
  view closes the floating action menu.
- `categoryColors.ts` exposes a curated 30-color categorical palette and
  `getCategoryColor(index)`. Colors are assigned by stable expense-category
  order, so a category keeps its color across months; categories beyond 30 get
  a deterministic HSL color generated with the golden angle.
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
- `totalIncome` is the sum of all transactions of the active account with
  `type: 'income'`. `totalExpenses` is the same for `type: 'expense'`.
- `balance` is `totalIncome - totalExpenses` of the active account and is
  independent of the month filter.
- `getAccountBalance(id)` applies the same all-time rule to any account's list
  (used by the account menu and the delete preview).
- Amounts are rounded to two decimals. `formatSignedCurrency(amount, type)` in
  `src/utils/format.ts` renders the `+`/`-` prefixed amount used by the activity
  list and the delete preview. `formatCompactCurrency(value)` renders short axis
  labels such as `$25` or `$1.2K`.
- Account, transaction, and category IDs are numeric and auto-incremental.
- `transactions`, `addTransaction`, `addIncome`, `addExpense`,
  `removeTransaction`, `addCategory`, `getCategoriesByType`, `getCategoryById`,
  `getCategoryName`, `getCategoryIconId`, `getTransactionsByMonth`,
  `getMonthTotals`, `transactionMonths`, and `availableMonths` keep their
  original contract, now scoped to the active account where applicable.
- `useCategoryDialog.ts` holds shared UI state for opening the category dialog from the floating action menu.
- `useAccountDialog.ts` holds shared UI state for the account dialog: `isAccountDialogOpen`, `accountDialogMode` (`create` | `edit`), `accountDialogTargetId`, `openCreateAccount()`, `openEditAccount(id)`, and `closeAccountDialog()`.
- `useTransactionDialog.ts` holds the quick-entry state shared by the dialog and
  the page: the `draft` (type, title, amount, categoryId, date), `parsedAmount`,
  `isDraftValid`, `categoryOptions`, `selectedCategory`, the open state, and the
  category sync that runs when the type changes. `submitTransaction()` adds the
  transaction to the active account, resets the form, closes the dialog, and
  returns the created month key (or `null` when the draft is invalid).
- `IndexPage.vue` is an orchestrator: it owns the selected month, the month
  menu, the floating action state, the active dashboard view, the all-time
  balance and the monthly summary cards, plus the pending-delete transaction
  and pending-delete account. It renders `ActivityPanel`,
  `SpendingBreakdownPanel`, `DailySpendingPanel`, and `MonthlyTrendPanel` (all
  mounted, switched with `v-show` so the activity collapse/pagination state
  survives), the
  `AccountSwitcher`, the floating `ViewSwitcher`, and the dialogs
  (`TransactionDialog`, `CategoryDialog`, `AccountDialog`,
  `DeleteTransactionDialog`, `DeleteAccountDialog`, `ExportDialog`), switches
  the selected month when a transaction is created, and clears pending
  deletions when the active account changes.
- `AccountSwitcher.vue` renders the account chip inside the balance card and its
  menu: one row per account with icon, name, all-time balance, edit button, and
  delete button (default account excluded), plus a `New account` footer action.
  Selecting a row switches the active account; edit/create use
  `useAccountDialog`; delete is emitted to the page as `delete(account)`.
- `AccountDialog.vue` owns the create/edit account modal: name input, icon
  picker (shared `.icon-picker` primitives), duplicate validation copy, and
  save/cancel actions. Creating selects the new account.
- `DeleteAccountDialog.vue` owns the account deletion confirmation. It receives
  the pending `account` prop, shows the transaction count and all-time balance,
  and emits `close` / `confirm`; nothing is removed until the page handles
  `confirm`.
- `ActivityPanel.vue` renders the activity panel for a given `monthKey`,
  `accountId`, and transaction list. It owns the collapse state and the 10-rows
  pagination, and resets pagination when the month or the account changes; it
  emits `delete` with the selected transaction.
- `ViewSwitcher.vue` renders the floating bottom-center pill with the four
  view buttons, tooltips, `aria-label`, and `aria-pressed`. Its sticky wrapper
  is click-through (`pointer-events: none`) while the pill itself is
  interactive, so the add FAB remains usable.
- `SpendingBreakdownPanel.vue` renders the expense donut and legend for a
  `monthKey`. Segments use `stroke-dasharray`/`stroke-dashoffset` on an SVG
  circle, the center shows the total (or the hovered category), and hovering a
  segment or legend row dims the other segments. It shows an empty state when
  the month has no expenses.
- `DailySpendingPanel.vue` renders the daily expense curve for a `monthKey` in
  an SVG viewBox (300x200): rounded Y axis (`niceStep` 1/2/2.5/5/10 steps with
  three intervals), five X ticks across the month, gradient area, monotone cubic
  Bezier line, spending-day dots, and an active guide/halo. Pointer events map
  client X to the nearest day; touch keeps the tapped selection; keyboard
  arrows/Home/End move the active day; the readout is a clamped floating pill
  keyed to the active point. Line draw and area fade animate on data changes
  and are disabled with `prefers-reduced-motion`. Empty state when total expense
  is zero.
- `MonthlyTrendPanel.vue` renders six grouped bars (income and expenses) for the
  window ending at `monthKey`, scaled to the highest value, with a legend,
  short month labels, a highlighted selected month, focusable bars with
  tooltips and `aria-label`, and an empty state when every month is zero.
- `TransactionDialog.vue` owns the `New transaction` modal markup and form,
  including a context line that names the active account. It emits
  `created(monthKey)` after a successful submit.
- `CategoryDialog.vue` owns the `Add category` modal, its validation copy and
  the icon picker. When the created type matches the draft type it preselects
  the new category in the transaction draft.
- `DeleteTransactionDialog.vue` owns the confirmation modal. It receives the
  pending `transaction` prop and emits `close` / `confirm`; nothing is removed
  until the page handles `confirm`.
- `src/utils/export.ts` owns the export pipeline. `collectScopeTransactions`
  gathers `{ account, transaction }` entries for the active account or every
  account. `collectExportRows` filters inclusively by `fromISO`/`toISO`
  (`isoToEpoch`), resolves account and category names, and sorts chronological
  ascending by date then id. `toCsv` writes `account,title,amount,type,category,date`
  with a UTF-8 BOM, CRLF line endings, and RFC 4180 quoting. `toJson` writes a
  flat, 2-space indented array of `{ account, title, amount, type, category, date }`.
  `buildExportFilename` builds `<account>_<from>_<to>.<ext>` or
  `all_accounts_<from>_<to>.<ext>`, replacing whitespace and stripping illegal
  filename characters into `_`. `downloadExport` first calls the local Android
  Capacitor plugin `ExportSaver` (`ExportPlugin.java`) with the file bytes
  encoded as base64. On Android 10+ the plugin writes the file to the public
  `Downloads` folder through MediaStore and shows a confirmation toast; on
  Android 9 and older it writes to the app cache and opens the system share
  sheet through FileProvider. If the plugin is unavailable or fails,
  `downloadExport` tries the Web Share sheet with a `File` when
  `navigator.canShare` supports files, and finally falls back to a Blob and
  temporary anchor download for regular browsers. `downloadExport` throws a
  descriptive `Error` when saving fails, collecting the native plugin failure
  (including its code), share availability/check failures, and share errors with
  `name`/`message`; on native builds it does not pretend the unsupported Blob
  anchor succeeded. `ExportDialog` keeps the dialog open and shows the message
  in an `Export failed` alert, and resets the alert on reopen.
- `useExportDialog.ts` holds shared export UI state: `isExportDialogOpen`,
  `exportDialogFormat` (default `csv`; keeps the last used format for the
  session), `openExportDialog(format?)`, and `closeExportDialog()`.
- `ExportDialog.vue` owns the export modal: format and scope option cards,
  preset chips, two read-only date fields with Quasar `q-date` popups, live
  summary (count, included accounts, income/expense totals, filename preview),
  empty state, and the export action. Inverted date picks auto-correct the
  opposite bound, manual edits clear the preset highlight, and `All time` uses
  the earliest/latest transaction of the selected scope. Opening resets scope to
  `account` and range to `This month` while keeping the last format.
- `MainLayout.vue` is a header-only shell: app bar, title, profile badge, the
  router view, and the `ProfileDialog` (mounted at layout level so the
  onboarding modal covers every route). The badge is a button that shows the
  profile name and opens the profile dialog in edit mode. It has no drawer and
  no page actions.
- `useUserProfile.ts` keeps shared profile state at module level: `profile`
  (`{ name, showCents }`), `profileName`, `showCents` (defaults to `false`),
  `hasProfile`, `profileDialogMode` (`onboarding` | `edit`),
  `isProfileDialogOpen`, `setProfileName(name)` (normalized name, trimmed,
  whitespace-collapsed, max 32 chars; rejects empty names),
  `setShowCents(value)`, `openProfileDialog()`, and `closeProfileDialog()`
  (refuses to close while no name is stored). State initializes with the dialog
  open whenever the stored profile is empty, and reopens onboarding if the
  profile becomes empty.
- `ProfileDialog.vue` owns the onboarding/edit profile modal. In onboarding it
  is persistent (no ESC, backdrop, or close button; no Cancel), the submit
  action is disabled while the input is empty, and saving stores the name and
  closes it. In onboarding it also provides a compact `Restore from backup`
  action so a fresh device can load a saved backup immediately. In edit mode it
  preloads the current name, avatar icon, and `showCents` setting, shows a
  horizontal divider with a `Settings` section and a `Show cents` toggle switch
  (controlling decimal display in the UI and exports, without altering stored
  decimals), a `Data & backup` section with `Export data` (auto-downloads
  `money_manager_backup_YYYY-MM-DD.json` via `downloadExport`) and `Import data`
  (file picker + inline confirmation summary before overwriting local data),
  and offers close/cancel and `Save changes`.
- `src/types/backup.ts` and `src/utils/backup.ts` define the versioned full-app
  backup format (`format: 'money-manager-backup'`, `version: 1`, `exportedAt`,
  and `data` containing `profile`, `activeView`, `accounts`,
  `currentAccountId`, `categories`, and `transactionsByAccount`), filename
  builder (`buildBackupFilename`), serializer (`createBackupPayload`,
  `serializeBackup`), and validator (`parseBackupJson`).
- `useMoneyManager.replaceAllData(...)` atomically replaces accounts, active
  account, categories, and per-account transactions from a backup, normalizes
  all records, recomputes ID counters, persists every key, and removes orphan
  `mm.transactions.v2.account.*` keys. `useUserProfile.replaceProfile(...)`
  applies the imported profile settings without locking the user out if a
  backup profile name is empty.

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
  `monthBoundsISO` (first and last calendar day of a month key).

### Persistence

- Storage keys:
  - `mm.accounts.v1`: `Account[]` (`id`, `name`, `icon`).
  - `mm.currentAccount.v1`: id of the active account.
  - `mm.categories.v2`: global categories, shared by all accounts.
  - `mm.transactions.v2`: transactions of the default account (unchanged key,
    so existing v2 data keeps working without migration).
  - `mm.transactions.v2.account.<accountId>`: transactions of every non-default
    account. The key is created (`[]`) as soon as the account is created.
  - `mm.profile.v1`: `UserProfile` (`{ name, showCents }`). Starts empty
    (`{ name: '', showCents: false }`) when missing or invalid, which triggers
    the blocking onboarding dialog. Existing profiles without `showCents`
    default to `false`.
  - `mm.view.v1`: selected dashboard view (`activity` | `categories` |
    `daily` | `trend`). Defaults to `activity` when missing or invalid.
- **Mandatory backup & mock sync rule**: Whenever a new persisted storage key
  (`localStorage`, `sessionStorage`, or any other device/browser memory access)
  or persisted state field is added, changed, or removed:
  1. Register it in the full-app backup schema (`src/types/backup.ts` and
     `src/utils/backup.ts`).
  2. Wire it into both export and import inside `src/components/ProfileDialog.vue`
     (and its owning composable's load/replace logic).
  3. Update `mocks/money-manager-backup.mock.json` in the same change so the
     import test mock always stays up to date with the latest schema.
  4. Update this Persistence key list in `AGENTS.md`.
- On startup, stored JSON is loaded and validated.
- Accounts are normalized: positive unique ids, trimmed/collapsed names, icon
  IDs validated against the catalog (`wallet` fallback), case-insensitive unique
  names. If the default account (id 1) is missing it is re-inserted at the top.
- `mm.currentAccount.v1` pointing to a missing account falls back to id 1.
- Missing/invalid transaction data becomes an empty list for every account
  (the default account included). No sample data is seeded.
- Orphan `mm.transactions.v2.account.*` keys (not matching a stored account) are
  removed on startup.
- Category/transaction/account records are normalized (including icon IDs)
  before use.
- Legacy `mm.categories.v1` and `mm.transactions.v1` keys are removed on startup.
  The v2 change is a clean start; v1 data is intentionally not migrated.
- Changes to accounts, the active account, categories, and transactions are saved
  automatically through watchers. Deleting an account also removes its storage
  key.
- Storage read/write errors are handled safely (the app remains usable in memory).
- Local data is device/browser specific and is erased if storage is cleared. The
  default account is recreated on the next start; other accounts are gone.

### Domain model

```ts
type TransactionType = 'income' | 'expense'

interface Account {
  id: number
  name: string
  icon: string
}

interface UserProfile {
  name: string
}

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
- [x] Floating action menu in the page holds the create and export actions.

2. **Types and in-memory logic**

- [x] Create `src/types/transaction.ts` with the `Transaction` interface.
  - [x] Create `src/composables/useMoneyManager.ts` with `totalIncome`,
        `totalExpenses`, `balance`, and a reactive transactions list.
- [x] No sample data is seeded; every account starts with an empty list.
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

9. **Multiple accounts**

- [x] Keep `mm.transactions.v2` as the default account's transaction list and
      add a default account (`id 1`) that always exists, even after storage is
      cleared.
- [x] Allow creating accounts with a name and an icon; creating an account
      creates its empty transaction list key and selects it.
- [x] Replace the balance card dot pill with an account chip that shows the
      active account and opens an account menu.
- [x] Allow switching account, editing any account's name/icon, and deleting
      non-default accounts.
- [x] Deleting an account requires a confirmation dialog that warns that all its
      transactions will be permanently deleted; deleting the active account
      falls back to the default.
- [x] Scope `balance`, monthly totals, activity, and month menus to the active
      account. Categories stay global.

10. **Export transactions**

- [x] Add an `Export data` action to the floating action menu that opens the
      export modal without adding routes or dependencies.
- [x] Offer CSV (default) and JSON formats, with the last used format kept for
      the session.
- [x] Scope exports to the active account (default) or all accounts.
- [x] Filter by inclusive date range with presets (`This month`, `Last month`,
      `Last 3 months`, `This year`, `All time`) and two date fields
      (`Start date` / `End date`) each with its own Quasar date picker popup;
      default to the current device month and auto-correct inverted bounds.
- [x] Show a live summary and filename preview; disable export when the
      selection has no transactions.
- [x] CSV: `account,title,amount,type,category,date` with UTF-8 BOM, CRLF, and
      RFC 4180 escaping. JSON: flat array of objects with the same fields.
      Dates are `YYYY-MM-DD` (UTC-anchored calendar days); amounts are positive
      numbers and `type` carries the sign.
- [x] Filenames: `<account>_<from>_<to>.<csv|json>` or
      `all_accounts_<from>_<to>.<csv|json>`, sanitized for the filesystem.
- [x] Save exports in the Android APK through the local `ExportSaver` Capacitor
      plugin (`Downloads` on Android 10+, share sheet on older versions), while
      keeping Blob/anchor downloads for the web and the Web Share fallback, with
      no new dependencies.

11. **Dashboard views**

- [x] Add a floating bottom-center selector (Activity, By category, Daily
      spending, 6-month trend) next to the add FAB, persisted in `mm.view.v1`.
- [x] Add a category spending donut for the selected month with every non-zero
      category, a stable 30-color palette, total, legend, and empty state.
- [x] Add a curved daily spending line chart between By category and 6-month
      trend, with days of the month on the X axis, expense on the Y axis, peak
      highlighting, pointer/touch and keyboard inspection, summary strip, and
      empty state.
- [x] Add grouped income/expense bars for the selected month plus the five
      previous months, scaled to the maximum, with labels and an empty state.
- [x] Keep the Activity collapse/pagination state across view switches; charts
      follow month and account changes.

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

- Backend/API, authentication, multi-user support, or synchronization.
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
- Do not remove or change `Transaction`/`Category`/`Account` semantics without updating consumers.
- Do not remove or bypass the default account invariant (id 1 always exists and cannot be deleted).
- Do not mix transactions of different accounts in the same storage list or add `accountId` to `Transaction` without migrating storage and consumers.
- Do not invent metrics, real financial data, or user information.
- Do not change the calendar-day epoch representation, its UTC anchoring, or the
  local/UTC getter split without migrating data and UI.
- Do not use `new Date('YYYY-MM-DD')`, `toISOString()`, or local/UTC getters
  interchangeably for calendar dates; use `src/utils/date.ts`.
- Do not run `git commit`, `git push`, or create PRs unless explicitly requested.
- Do not use emojis in the UI or documentation unless explicitly requested.
- Do not write comments or documentation in Spanish; the project is English-only.
- Do not leave `AGENTS.md` stale after a change.
- Do not add or change any `localStorage` / persistent memory key or persisted
  field without updating the full backup schema (`src/types/backup.ts`,
  `src/utils/backup.ts`, `ProfileDialog.vue` export/import),
  `mocks/money-manager-backup.mock.json`, and the Persistence section of
  `AGENTS.md` in the same change.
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
  `.type-switch*`, `.category-icon*`, `.icon-picker*`, `.tx-item__icon`,
  `.tx-item__amount`, `.date-field*`, `.mm-date-picker`, `.panel*`,
  `.empty-state*`, `.count-badge`) live in `src/css/primitives.scss`. It is
  loaded globally from `quasar.config.js`, so it uses plain selectors without
  `:deep()`. `app.scss` holds only design tokens and base styles.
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
- Evaluate transfers between accounts, a consolidated total across accounts, or account reordering when scope requires it.
- Document a future v3 migration path if the persisted schema changes again.

## 12. Recent history

- 2026-12-28: Added full-app JSON backup export and import inside
  `ProfileDialog.vue` (`Data & backup` section in edit mode, plus
  `Restore from backup` in onboarding). Exporting generates a versioned
  `money_manager_backup_YYYY-MM-DD.json` containing all persisted data
  (`profile`, `activeView`, `accounts`, `currentAccountId`, `categories`, and
  `transactionsByAccount`) and auto-downloads it via `downloadExport`. Importing
  validates the JSON envelope, displays an inline preview confirmation before
  replacing local data, atomically restores state via `replaceAllData`,
  `setActiveView`, and `replaceProfile`, and cleans orphan account keys. Added
  `src/types/backup.ts`, `src/utils/backup.ts`,
  `mocks/money-manager-backup.mock.json`, and the mandatory rule in `AGENTS.md`
  to include every new persistent memory access in both the backup pipeline and
  the mock file.

- 2026-12-17: Added the Daily spending view. A fourth view button
  (`show_chart`, placed between By category and 6-month trend) shows a curved
  expense line for the selected month with days on the X axis and spending on
  the Y axis. Added `DailySpendingPoint` and `'daily'` to `types/charts.ts`,
  `getDailySpending(monthKey)` in `useMoneyManager`, `formatCompactCurrency` in
  `utils/format.ts`, `DailySpendingPanel.vue` with monotone cubic Bezier
  smoothing, gradient area fill, rounded Y ticks, summary strip, peak-day
  default readout, pointer/touch/keyboard inspection, live-region status, and
  empty state, plus `css/components/daily-spending.scss`. Wired the view into
  `useActiveView`, `ViewSwitcher`, and `IndexPage`. Verified with lint,
  typecheck, build, and a headless-Edge smoke test covering the selector order,
  view rendering, active-day interaction, keyboard traversal, and empty state.
- 2026-12-17: Added the dashboard view selector and charts. A floating pill at
  the bottom center (next to the add FAB) switches between Activity, a category
  spending donut for the selected month, and a six-month income/expense bar
  chart. Added `useActiveView.ts` (`mm.view.v1`), `getExpenseBreakdown` and
  `getMonthlyTrend` in `useMoneyManager`, a 30-color palette in
  `categoryColors.ts`, `ViewSwitcher.vue`, `SpendingBreakdownPanel.vue`,
  `MonthlyTrendPanel.vue`, their styles, and `types/charts.ts`. Shared
  panel/empty-state styles moved to `primitives.scss`, and the Activity panel
  stays mounted with `v-show` so its state survives view switches. Verified
  with lint, typecheck, build, and a headless-Edge CDP smoke test covering view
  switching, persistence, month navigation, chart data, mobile/desktop layout,
  and the add-button hit area.
- 2026-12-16: Added descriptive export failure feedback. `downloadExport` now
  throws an `Error` with every attempted method's failure details (native
  plugin message/code, share sheet availability/check errors, share errors,
  Blob/anchor errors), treats only an `AbortError` share cancellation as handled,
  and no longer falls through to the unsupported Blob anchor on native builds.
  `ExportDialog` awaits the export, shows a loading state, keeps the dialog open
  on failure, and displays an `Export failed` alert with the full message;
  `ExportPlugin.java` now includes the exception detail in its rejection text.
  Updated `AGENTS.md` and `README.md`. Verified with lint, typecheck, build,
  Android sync/Gradle build, and a mocked error-path test script.
- 2026-12-16: Fixed transaction export in the Android APK. Android WebView
  cannot download `blob:` URLs through an anchor and often lacks file support in
  `navigator.share`, so native builds now use a local Capacitor plugin
  (`ExportPlugin.java`, registered in `MainActivity.java`, plugin id
  `ExportSaver`). It receives base64 file bytes and on Android 10+ saves the
  file directly to the public `Downloads` folder via MediaStore (with a toast)
  or opens the system share sheet through FileProvider on older versions.
  `downloadExport` in `utils/export.ts` calls the plugin first, then keeps the
  Web Share and Blob/anchor fallbacks. Verified with lint, typecheck, web build,
  `quasar build -m capacitor -T android --skip-pkg`, Gradle `assembleDebug`, and
  a base64 round-trip check of the native bridge call.
- 2026-12-16: Added transaction export. A third FAB action (`Export data`, icon
  `file_download`) opens `ExportDialog`, offering CSV (default) or JSON, scope
  `This account` or `All accounts`, date-range presets plus `Start date` /
  `End date` fields with Quasar date popups (defaults to the current device
  month, auto-corrects inverted bounds), a live count/totals/filename summary,
  and an empty-state guard. Added `utils/export.ts` (filters, CSV with BOM/CRLF
  and RFC 4180 escaping, flat JSON, sanitized filenames, Blob/anchor download
  with native Web Share fallback), `types/export.ts`, `useExportDialog.ts`,
  `ExportDialog.vue` and `export-dialog.scss`; exposed
  `getAccountTransactions(id)` from `useMoneyManager`; added `monthBoundsISO`
  to `utils/date.ts`; moved `.date-field` and `.mm-date-picker` primitives to
  `primitives.scss`; updated `IndexPage.vue`. Filenames use
  `<account>_<from>_<to>.<ext>` or `all_accounts_<from>_<to>.<ext>`. Verified
  with lint, typecheck, build, utility assertions, and headless-Edge smoke tests
  covering defaults, scope/format switching, presets, date auto-correction,
  empty state, reopen reset, and downloaded CSV/JSON filenames and contents.
- 2026-12-16: Added the local user profile (`mm.profile.v1`, `{ name }`,
  initialized empty). While the name is missing, a persistent `ProfileDialog`
  locks the app and only allows saving a non-empty name; the header badge shows
  the profile name next to the `person` icon and reopens the dialog in edit
  mode when tapped. Added `types/profile.ts`, `useUserProfile.ts`,
  `ProfileDialog.vue`, and its stylesheet.
- 2026-12-16: Removed the seeded sample transactions. A fresh start (or invalid
  stored data) now gives every account, including the default one, an empty
  transaction list. Removed `createDefaultTransactions` and the unused
  `epochInCurrentMonth` date helper. Data already stored on a device is
  untouched, so transactions seeded by earlier versions remain until deleted.
- 2026-12-16: Added multiple accounts. `mm.accounts.v1` stores `{ id, name, icon }`
  with an undeletable default account (`Main account`, id 1), `mm.currentAccount.v1`
  stores the active account, the default account keeps `mm.transactions.v2`, and
  every other account gets its own `mm.transactions.v2.account.<id>` list.
  Replaced the balance card dot pill with `AccountSwitcher` (account chip + menu
  with per-account all-time balance, switch, edit, delete, and `New account`),
  added `AccountDialog` (create/edit name + icon) and `DeleteAccountDialog`
  (confirmation with transaction count, balance, and destructive warning),
  scoped balance/month totals/activity/month menu to the active account, reset
  activity pagination on account change, showed the active account in the
  transaction dialog, and moved the shared `.icon-picker` styles to
  `primitives.scss` while making the icon-heavy dialogs scroll on small screens.
  Verified with lint, typecheck, build, and a headless-Edge smoke test covering
  create/edit/switch/delete flows, duplicate validation, persistence, fallback
  to the default account, and storage clearing.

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
