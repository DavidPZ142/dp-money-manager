# Money Manager - Project guide for agents

> Last updated: 2026-12-11
> Status: functional in-memory base, verified, no data persistence.
> Maintenance: whenever code, configuration, UI, behavior, or scope changes,
> update this document in the same change.

## 1. What this project is

Money Manager is a mobile-first personal finance app built with Quasar 2, Vue 3
(`<script setup lang="ts">`), TypeScript, and Vite. It lets users review total
income, total expenses, and balance, add transactions, and delete them.

All data lives **in memory** for the current browser session. There is no
backend, authentication, database, or local persistence.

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

- Clean header with the `Money Manager` title.
- Side drawer with navigation to `Overview`, `Income`, and `Expenses`.
- Drawer navigation uses internal anchors with smooth scroll, not child routes.
- Highlighted card with the **Total balance**.
- Compact **Income** and **Expenses** cards with semantic colors.
- Quick form to add income or expenses.
- Immediate reactive calculation of `totalIncome`, `totalExpenses`, and `balance`.
- Recent transactions list with delete support.
- Initial sample data.
- Currency and date formatting with `Intl` and the `en-US` locale.
- Empty state for the list, add/remove transitions, and a balance micro-animation.
- `ErrorNotFound` page kept for unknown routes.
- Design tokens centralized in `src/css/app.scss`.
- Unused Quasar template files have been removed.

Verification passing:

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
  composables/useMoneyManager.ts
  css/app.scss
  css/quasar.variables.scss
  layouts/MainLayout.vue
  pages/ErrorNotFound.vue
  pages/IndexPage.vue
  router/index.js
  router/routes.js
  types/transaction.ts
  utils/format.ts
```

The old `EssentialLink.vue`, `SecondPage.vue`, `useTasks.ts`, `types/task.ts`,
and the default vertical logo no longer exist.

## 5. Architecture and data flow

- `useMoneyManager.ts` keeps shared state at module level.
- State includes `transactions`, plus computed `totalIncome`, `totalExpenses`,
  and `balance`.
- `totalIncome` is the sum of transactions with `type: 'income'`.
- `totalExpenses` is the sum of transactions with `type: 'expense'`.
- `balance` is `totalIncome - totalExpenses`.
- Amounts are rounded to two decimals.
- Transaction IDs are numeric and auto-incremental.
- `addTransaction`, `addIncome`, `addExpense`, and `removeTransaction` are the
  composable's public API.
- `IndexPage.vue` consumes the composable and is the only place with form UI logic.
- `MainLayout.vue` contains no business logic.

### Domain model

```ts
type TransactionType = 'income' | 'expense'

interface Transaction {
  id: number
  title: string
  amount: number
  type: TransactionType
  date: string // ISO: YYYY-MM-DD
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
   - [x] Keep the drawer with Overview, Income, and Expenses, minimal and modern.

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
   - [x] Recent transactions list with delete option.

4. **Cleanup and quality**
   - [x] No unused files from the default template.
   - [x] No TypeScript or lint errors.

5. **English-only language**
   - [x] Code identifiers, UI copy, documentation, and **all code comments**
         must be written in English.

6. **Keep the project state document current**
   - [x] Every change to code, configuration, UI, behavior, or scope must update
         this `AGENTS.md` in the same change.

## 8. What an agent can do

Without extra confirmation, within the current scope:

- Improve styling, spacing, accessibility, copy, and responsiveness.
- Refactor UI while preserving the `useMoneyManager` API.
- Add form validation and visual feedback.
- Add fields to the form if the type, composable, and UI are updated together.
- Add new values derived from `transactions`.
- Add tests if a test framework is introduced and configured.
- Update this documentation and the verification commands.
- Fix calculation, formatting, or interaction bugs.

Changes that require explicit user confirmation:

- Persistence with `localStorage`, IndexedDB, an API, or a database.
- Authentication, multi-user support, accounts, or synchronization.
- New production dependencies.
- Switching away from Quasar/Vue or to another UI kit.
- Changing currency, locale, or the data model incompatibly.
- Turning the app into a multi-page app with real child routes.

## 9. What an agent must not do

- Do not add a backend, API, authentication, or persistence without an explicit request.
- Do not introduce Pinia, Vuex, Tailwind, shadcn/ui, or another design system.
- Do not reintroduce template content, links, logos, or pages from Quasar.
- Do not modify `.agents/skills/` or any skill resources.
- Do not edit `node_modules/`, `.quasar/`, `dist/`, or generated files.
- Do not remove or change `Transaction` semantics without updating consumers.
- Do not invent metrics, real financial data, or user information.
- Do not change the ISO `YYYY-MM-DD` date format without migrating data and UI.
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
- Neutral palette with a teal accent; green for income and red for expenses.
- Do not use pure black or neon gradients.
- Mobile-first: no horizontal scroll, comfortable touch targets, and a
  max-width content shell.
- Keep `scroll-margin-top` on drawer target sections.
- Respect `prefers-reduced-motion`.
- UI copy and documentation are written in English.

### Design skills

The project skills live in `.agents/skills/`, not `.opencode/skills/`.
The visual reference applied is `taste-design`; `design-md` can be used to
document the design system. Skills are read-only for product tasks.

## 11. Technical debt and possible next steps

- Define persistence: `localStorage` for personal use or a backend if required.
- Add unit tests for the composable and form validations.
- Evaluate real routes for Income and Expenses if the drawer should filter views.
- Allow choosing currency/locale instead of fixing `en-US` and `$`.
- Convert router `.js` files to `.ts` for full consistency.
- Visually adapt `ErrorNotFound.vue` to the current design system.
- Add transaction editing or categories when scope requires it.

## 12. Recent history

- 2026-12-11: Built the product base: clean layout, drawer, in-memory finance
  composable, quick form, summary, list, currency/date formatting, design tokens,
  and default template cleanup.
- 2026-12-11: Moved the whole project to English (UI, identifiers, docs, locale)
  and added the rules for English-only comments and keeping this document current.
