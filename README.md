# Money Manager

Mobile-first personal finance app built with Quasar 2, Vue 3, TypeScript, and
Vite. It tracks an all-time balance, shows income and expenses per month, and
stores transactions and categories locally on the device.

There is no backend, authentication, or remote sync. Data lives in
`localStorage` (browser and Capacitor WebView/APK) and is erased if the browser
or app storage is cleared.

## Features

- All-time total balance plus month-filtered Income and Expenses cards.
- Month selector that defaults to the current device month and only opens a menu
  when more than one month has transactions.
- Floating action button (`+`) that expands into `New transaction` and
  `Add category`.
- New transaction modal with type switch, description, amount, date picker, and
  category selection.
- Category creation with an income/expense type, name, and an in-app SVG icon
  catalog.
- Activity list filtered by month, expanded by default, sorted newest first, and
  paginated (`Load more`).
- Delete flow with a confirmation dialog and a transaction preview.
- Local persistence with a versioned schema (`mm.categories.v2`,
  `mm.transactions.v2`).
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
  components/       Activity panel and transaction/category/delete dialogs
  composables/      Shared state: money manager, dialog state, transaction draft
  constants/        In-app SVG icon catalog for categories
  css/              Design tokens, shared primitives and per-component styles
  layouts/          Header-only layout shell
  pages/            Overview page and not-found page
  types/            Transaction and category models
  utils/            Date and formatting helpers
src-capacitor/      Capacitor Android project
```

## Local data notes

- Storage keys: `mm.categories.v2` and `mm.transactions.v2`.
- Invalid or missing stored data is replaced with seeded defaults.
- Legacy v1 keys are removed on startup; v1 data is intentionally not migrated.
- Currency, dates, and month labels use `Intl` with the `en-US` locale.
