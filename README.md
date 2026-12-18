# Money Manager

Mobile-first personal finance app built with Quasar 2, Vue 3, TypeScript, and
Vite. It manages multiple accounts, tracks an all-time balance per account, shows
income and expenses per month, switches between an activity list, a category
spending donut, and a six-month income/expense bar chart, exports transactions
as CSV or JSON, and stores transactions, accounts, and categories locally on
the device.

There is no backend, authentication, or remote sync. Data lives in
`localStorage` (browser and Capacitor WebView/APK) and is erased if the browser
or app storage is cleared.

## Features

- Multiple accounts, each with its own transaction list. The default account
  (`Main account`) always exists and cannot be deleted; other accounts can be
  created with a name and icon, renamed, re-iconized, switched, and deleted.
- Account switcher chip in the balance card that opens a menu with every
  account's all-time balance, edit/delete actions, and a `New account` action.
- Deleting an account requires a confirmation dialog that previews how many
  transactions and what balance will be permanently lost.
- All-time total balance per active account plus month-filtered Income and
  Expenses cards.
- Month selector that defaults to the current device month and only opens a menu
  when more than one month has transactions.
- Floating action button (`+`) that expands into `New transaction`,
  `Add category`, and `Export data`.
- New transaction modal with type switch, description, amount, date picker, and
  category selection.
- Category creation with an income/expense type, name, and an in-app SVG icon
  catalog.
- Activity list filtered by month, expanded by default, sorted newest first, and
  paginated (`Load more`).
- Floating view selector at the bottom center, next to the add button, with
  three views: Activity, By category, and 6-month trend. The selected view is
  remembered in `mm.view.v1`.
- Category spending donut for the selected month: every expense category with
  spending sorted highest first, a stable 30-color palette, the month total in
  the center, and a legend with amounts and percentages.
- Six-month trend: grouped income and expense bars for the selected month plus
  the five previous months, scaled to the highest value.
- Delete flow with a confirmation dialog and a transaction preview.
- Transaction export modal: CSV or JSON format, active-account or all-accounts
  scope, date-range presets (`This month` default, `Last month`,
  `Last 3 months`, `This year`, `All time`) plus two calendar date fields, live
  count/totals and filename preview, and a disabled action when the range is
  empty. On the web, files download as `<account>_<start>_<end>.<ext>` or
  `all_accounts_<start>_<end>.<ext>`; CSV columns are
  `account,title,amount,type,category,date` with `YYYY-MM-DD` dates. In the
  Android APK (10+) exports are saved directly to the device `Downloads` folder
  through the local native `ExportSaver` plugin; older Android versions open
  the system share sheet. If an export fails, the dialog stays open and shows an
  `Export failed` notice with the specific reason.
- Local persistence with versioned keys: `mm.accounts.v1`, `mm.currentAccount.v1`,
  `mm.categories.v2`, `mm.transactions.v2` (default account),
  `mm.transactions.v2.account.<id>` (other accounts), `mm.profile.v1`, and
  `mm.view.v1`.
- Calendar-day dates stored as epoch milliseconds anchored to UTC midnight, so a
  day never shifts across time zones or daylight saving time.
- English-only UI copy, identifiers, comments, and documentation.

## Tech stack

- Quasar 2 and `@quasar/app-vite` 3.
- Vue 3 with `<script setup lang="ts">`.
- TypeScript and `vue-tsc`.
- Vue Router in `hash` mode.
- `oxfmt` and `oxlint` for formatting and linting.
- Material Icons and Roboto provided by Quasar.

## Install the dependencies

```bash
npm install
```

### Start the app in development mode

```bash
npm run dev
```

### Format and lint

```bash
npm run lint
```

Check only (no writes):

```bash
npm run lint:check
```

### Type check

```bash
npm run typecheck
```

### Build the app for production (SPA)

```bash
npm run build
```

## Create a Quasar project from scratch

Only needed when starting a brand-new project:

```powershell
# Create the project from scratch
npm init quasar

# Enter the folder and start the local dev server
cd project-name
quasar dev
```

## Skills for OpenCode

Optional design/frontend skills can be installed with the `skills` CLI. When
prompted, select OpenCode so they are saved in `.opencode/skills/`.

```powershell
# Google Labs (Stitch - UI design and design systems)
npx skills add google-labs-code/stitch-skills

# Anthropic (modern frontend design)
npx skills add anthropics/skills --skill frontend-design

# Vercel (frontend / web best practices)
npx skills add vercel-labs/agent-skills

# Search the directory for other skills
npx skills find google
npx skills find vue
npx skills find frontend-design
```

This repository also ships its own project skills in `.agents/skills/` (used for
UI component work). They are read-only for product tasks.

## Prepare Android mode (first time per project)

```powershell
quasar mode add capacitor
```

Use a reverse-domain App ID, for example `com.david.moneymanager`. The current
Capacitor config uses `org.dp.moneymanager.app`.

## Build a debug APK (for testing)

```powershell
# 1. Build the dist, sync Capacitor, and run Gradle without opening Android Studio
quasar build -m capacitor -T android --skip-pkg

# 2. Build the APK with Gradle
cd src-capacitor\android
.\gradlew.bat assembleDebug
```

Generated APK:

```text
src-capacitor\android\app\build\outputs\apk\debug\app-debug.apk
```

## Build a release APK (signed with Android Studio)

```powershell
# Builds the dist, syncs Capacitor, and opens Android Studio
quasar build -m capacitor -T android
```

In Android Studio:

1. Go to `Build` → `Generate Signed App Bundle / APK...`.
2. Select `APK`, then choose or create a key store.
3. Select the `release` variant and click `Create`.

Generated APK:

```text
src-capacitor\android\app\release\app-release.apk
```

## Project structure

```text
src/
  components/       Activity panel, account switcher, and transaction/category/account/export dialogs
  composables/      Shared state: money manager, dialog state, and transaction draft
  constants/        Default account constants and the in-app SVG icon catalog
  css/              Design tokens, shared primitives and per-component styles
  layouts/          Header-only layout shell
  pages/            Overview page and not-found page
  types/            Account, transaction, category, profile, and export models
  utils/            Date, formatting, and export helpers
src-capacitor/      Capacitor Android project
```

## Local data notes

- Storage keys:
  - `mm.accounts.v1`: accounts (`id`, `name`, `icon`); id 1 is the default
    account and is always present.
  - `mm.currentAccount.v1`: id of the selected account.
  - `mm.categories.v2`: global categories shared by every account.
  - `mm.transactions.v2`: transactions of the default account.
  - `mm.transactions.v2.account.<id>`: transactions of each other account.
- No sample transactions are seeded: every account, including the default one,
  starts empty. Missing or invalid stored data becomes an empty list, while the
  default account and default categories are recreated when missing.
- Legacy v1 keys are removed on startup; v1 data is intentionally not migrated.
- Orphan per-account transaction keys are removed on startup.
- Currency, dates, and month labels use `Intl` with the `en-US` locale.
