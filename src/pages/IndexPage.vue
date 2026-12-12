<template>
  <q-page class="money-page">
    <div class="page-shell">
      <header id="overview" class="page-heading">
        <p class="eyebrow">Overview</p>
        <h1 class="page-title">Your money, in order</h1>
        <p class="page-subtitle">
          Track your balance, add transactions, and keep your finances clear.
        </p>
      </header>

      <section class="balance-card" aria-label="Total available balance">
        <div class="balance-card__top">
          <div class="balance-card__heading">
            <span class="balance-card__icon">
              <q-icon name="account_balance_wallet" size="20px" />
            </span>
            <div>
              <p class="balance-card__label">Total balance</p>
              <p class="balance-card__caption">
                Available after income and expenses
              </p>
            </div>
          </div>

          <span class="balance-card__pill">
            <span class="balance-card__dot" />
            Live
          </span>
        </div>

        <p class="balance-card__amount" :class="{ 'is-negative': balance < 0 }">
          {{ formatCurrency(balance) }}
        </p>

        <div class="balance-card__footer">
          <span class="balance-card__meta">
            <q-icon name="south_west" size="14px" />
            Income {{ formatCurrency(totalIncome) }}
          </span>
          <span class="balance-card__meta">
            <q-icon name="north_east" size="14px" />
            Expenses {{ formatCurrency(totalExpenses) }}
          </span>
        </div>
      </section>

      <section class="summary-grid">
        <article id="income" class="summary-card summary-card--income">
          <span class="summary-card__icon">
            <q-icon name="south_west" size="20px" />
          </span>
          <div>
            <p class="summary-card__label">Income</p>
            <p class="summary-card__amount">
              {{ formatCurrency(totalIncome) }}
            </p>
          </div>
        </article>

        <article id="expenses" class="summary-card summary-card--expense">
          <span class="summary-card__icon">
            <q-icon name="north_east" size="20px" />
          </span>
          <div>
            <p class="summary-card__label">Expenses</p>
            <p class="summary-card__amount">
              {{ formatCurrency(totalExpenses) }}
            </p>
          </div>
        </article>
      </section>

      <section class="panel">
        <div class="panel__head">
          <div>
            <p class="eyebrow">Quick entry</p>
            <h2 class="panel__title">New transaction</h2>
          </div>
          <q-icon name="bolt" size="20px" class="panel__head-icon" />
        </div>

        <form class="quick-form" novalidate @submit.prevent="submitTransaction">
          <div class="type-switch" role="group" aria-label="Transaction type">
            <button
              type="button"
              class="type-switch__option"
              :class="{
                'is-active': draft.type === 'income',
                'is-active--income': draft.type === 'income'
              }"
              :aria-pressed="draft.type === 'income'"
              @click="draft.type = 'income'"
            >
              <q-icon name="south_west" size="18px" />
              Income
            </button>

            <button
              type="button"
              class="type-switch__option"
              :class="{
                'is-active': draft.type === 'expense',
                'is-active--expense': draft.type === 'expense'
              }"
              :aria-pressed="draft.type === 'expense'"
              @click="draft.type = 'expense'"
            >
              <q-icon name="north_east" size="18px" />
              Expense
            </button>
          </div>

          <q-input
            v-model="draft.title"
            class="field"
            outlined
            label="Description"
            placeholder="e.g. Groceries"
            maxlength="60"
            autocomplete="off"
          />

          <div class="field-row">
            <q-input
              v-model="draft.amount"
              class="field"
              outlined
              type="number"
              label="Amount"
              placeholder="0.00"
              prefix="$"
              min="0"
              step="0.01"
              inputmode="decimal"
            />

            <q-input
              v-model="draft.date"
              class="field date-field"
              outlined
              label="Date"
              readonly
            >
              <template #append>
                <q-icon name="event" class="date-field__icon" />
              </template>
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="draft.date"
                  mask="YYYY-MM-DD"
                  color="primary"
                  class="mm-date-picker"
                  minimal
                >
                  <div class="row items-center justify-end q-gutter-sm">
                    <q-btn
                      v-close-popup
                      label="Today"
                      color="primary"
                      flat
                      no-caps
                      @click="draft.date = todayISO()"
                    />
                    <q-btn
                      v-close-popup
                      label="Done"
                      color="primary"
                      flat
                      no-caps
                    />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-input>
          </div>

          <q-select
            v-model="draft.category"
            class="field"
            outlined
            :options="categoryOptions"
            label="Category"
            option-label="name"
            option-value="name"
            emit-value
            map-options
            behavior="menu"
          >
            <template #option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section avatar class="category-option__avatar">
                  <span
                    class="category-icon"
                    :class="
                      draft.type === 'income' ? 'is-income' : 'is-expense'
                    "
                    aria-hidden="true"
                    v-html="getCategoryIcon(scope.opt.icon).svg"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ scope.opt.name }}</q-item-label>
                </q-item-section>
              </q-item>
            </template>

            <template #selected-item>
              <div v-if="draft.category" class="category-selected">
                <span
                  class="category-icon category-icon--small"
                  :class="draft.type === 'income' ? 'is-income' : 'is-expense'"
                  aria-hidden="true"
                  v-html="
                    getCategoryIcon(getCategoryIconId(draft.category)).svg
                  "
                />
                <span>{{ draft.category }}</span>
              </div>
            </template>

            <template #no-option>
              <q-item>
                <q-item-section class="text-grey-7">
                  No categories available
                </q-item-section>
              </q-item>
            </template>
          </q-select>

          <p class="category-hint">
            Need a new category? Use
            <span class="category-hint__action">Add category</span> from the
            menu.
          </p>

          <q-btn
            unelevated
            no-caps
            class="submit-btn full-width"
            :color="draft.type === 'income' ? 'positive' : 'negative'"
            :disable="!isDraftValid"
            :icon="draft.type === 'income' ? 'add' : 'remove'"
            :label="draft.type === 'income' ? 'Add income' : 'Add expense'"
            type="submit"
          />
        </form>
      </section>

      <section class="panel panel--list">
        <div class="panel__head">
          <div>
            <p class="eyebrow">Activity</p>
            <h2 class="panel__title">Recent transactions</h2>
          </div>
          <span class="count-badge">{{ transactions.length }}</span>
        </div>

        <TransitionGroup
          v-if="transactions.length > 0"
          name="tx"
          tag="ul"
          class="tx-list"
        >
          <li
            v-for="transaction in transactions"
            :key="transaction.id"
            class="tx-item"
          >
            <span
              class="tx-item__icon"
              :class="
                transaction.type === 'income' ? 'is-income' : 'is-expense'
              "
              aria-hidden="true"
              v-html="getCategoryIcon(transaction.categoryIcon).svg"
            />

            <div class="tx-item__body">
              <p class="tx-item__title">{{ transaction.title }}</p>
              <p class="tx-item__meta">
                {{ transaction.category }} ·
                {{ formatDate(transaction.date) }} ·
                {{ transaction.type === 'income' ? 'Income' : 'Expense' }}
              </p>
            </div>

            <span
              class="tx-item__amount"
              :class="
                transaction.type === 'income' ? 'is-income' : 'is-expense'
              "
            >
              {{ formatSignedAmount(transaction) }}
            </span>

            <q-btn
              flat
              round
              dense
              icon="delete_outline"
              class="tx-item__delete"
              aria-label="Delete transaction"
              @click="removeTransaction(transaction.id)"
            />
          </li>
        </TransitionGroup>

        <div v-else class="empty-state">
          <q-icon name="receipt_long" size="28px" />
          <p class="empty-state__title">No transactions yet</p>
          <p class="empty-state__text">
            Add your first income or expense to get started.
          </p>
        </div>
      </section>
    </div>

    <q-dialog v-model="isCategoryDialogOpen">
      <q-card class="category-dialog">
        <q-card-section class="category-dialog__head">
          <div>
            <p class="eyebrow">Categories</p>
            <h3 class="category-dialog__title">Add category</h3>
          </div>
          <q-btn
            flat
            round
            dense
            icon="close"
            v-close-popup
            aria-label="Close"
          />
        </q-card-section>

        <q-card-section class="category-dialog__body">
          <div
            class="type-switch type-switch--compact"
            role="group"
            aria-label="Category type"
          >
            <button
              type="button"
              class="type-switch__option"
              :class="{
                'is-active': categoryDialogType === 'income',
                'is-active--income': categoryDialogType === 'income'
              }"
              :aria-pressed="categoryDialogType === 'income'"
              @click="categoryDialogType = 'income'"
            >
              <q-icon name="south_west" size="16px" />
              Income
            </button>

            <button
              type="button"
              class="type-switch__option"
              :class="{
                'is-active': categoryDialogType === 'expense',
                'is-active--expense': categoryDialogType === 'expense'
              }"
              :aria-pressed="categoryDialogType === 'expense'"
              @click="categoryDialogType = 'expense'"
            >
              <q-icon name="north_east" size="16px" />
              Expense
            </button>
          </div>

          <q-input
            v-model="newCategoryName"
            class="field"
            outlined
            label="Category name"
            maxlength="24"
            autocomplete="off"
          />

          <div>
            <p class="category-dialog__label">Icon</p>
            <div
              class="icon-picker"
              role="radiogroup"
              aria-label="Category icon"
            >
              <button
                v-for="icon in CATEGORY_ICONS"
                :key="icon.id"
                type="button"
                class="icon-picker__option"
                :class="{ 'is-selected': newCategoryIcon === icon.id }"
                :aria-label="icon.label"
                :aria-pressed="newCategoryIcon === icon.id"
                @click="newCategoryIcon = icon.id"
              >
                <span
                  class="category-icon"
                  :class="
                    categoryDialogType === 'income' ? 'is-income' : 'is-expense'
                  "
                  aria-hidden="true"
                  v-html="icon.svg"
                />
              </button>
            </div>
          </div>

          <p v-if="categoryError" class="category-dialog__error">{{
            categoryError
          }}</p>
        </q-card-section>

        <q-card-actions align="right" class="category-dialog__actions">
          <q-btn flat no-caps label="Cancel" v-close-popup />
          <q-btn
            unelevated
            no-caps
            color="primary"
            label="Save category"
            :disable="newCategoryName.trim().length === 0"
            @click="saveCategory"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { CATEGORY_ICONS, getCategoryIcon } from '@/constants/categoryIcons'
import { useCategoryDialog } from '@/composables/useCategoryDialog'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { Transaction, TransactionType } from '@/types/transaction'
import { formatCurrency, formatDate, todayISO } from '@/utils/format'

const {
  transactions,
  totalIncome,
  totalExpenses,
  balance,
  addTransaction,
  addCategory,
  getCategoriesByType,
  removeTransaction
} = useMoneyManager()

const { isCategoryDialogOpen, categoryDialogType } = useCategoryDialog()

const draft = reactive({
  type: 'income' as TransactionType,
  title: '',
  amount: '',
  category: '',
  date: todayISO()
})

const newCategoryName = ref('')
const newCategoryIcon = ref('other')
const categoryError = ref('')

const categoryOptions = computed(() => {
  return getCategoriesByType(draft.type)
})

const parsedAmount = computed(() => {
  return Number.parseFloat(String(draft.amount).replace(',', '.'))
})

const isDraftValid = computed(() => {
  return (
    draft.title.trim().length > 0 &&
    Number.isFinite(parsedAmount.value) &&
    parsedAmount.value > 0 &&
    draft.category.trim().length > 0 &&
    draft.date.length > 0
  )
})

watch(
  () => draft.type,
  type => {
    const options = getCategoriesByType(type).map(category => category.name)

    if (!options.includes(draft.category)) {
      draft.category = options[0] ?? ''
    }

    categoryError.value = ''
  },
  { immediate: true }
)

watch(
  () => isCategoryDialogOpen.value,
  isOpen => {
    if (isOpen) {
      newCategoryName.value = ''
      newCategoryIcon.value =
        categoryDialogType.value === 'income' ? 'salary' : 'other'
      categoryError.value = ''
    }
  }
)

watch(
  () => categoryDialogType.value,
  type => {
    if (isCategoryDialogOpen.value) {
      newCategoryIcon.value = type === 'income' ? 'salary' : 'other'
      categoryError.value = ''
    }
  }
)

function getCategoryIconId(name: string) {
  return (
    getCategoriesByType(draft.type).find(category => category.name === name)
      ?.icon ?? 'other'
  )
}

function saveCategory() {
  const name = newCategoryName.value.trim()
  if (!name) return

  const exists = getCategoriesByType(categoryDialogType.value).some(
    category => {
      return category.name.toLowerCase() === name.toLowerCase()
    }
  )

  if (exists) {
    categoryError.value = 'This category already exists for the selected type.'
    return
  }

  const created = addCategory(
    name,
    categoryDialogType.value,
    newCategoryIcon.value
  )
  if (!created) {
    categoryError.value = 'Could not create the category.'
    return
  }

  if (draft.type === categoryDialogType.value) {
    draft.category = created.name
  }

  isCategoryDialogOpen.value = false
}

function submitTransaction() {
  if (!isDraftValid.value) return

  const added = addTransaction({
    title: draft.title,
    amount: parsedAmount.value,
    type: draft.type,
    category: draft.category,
    date: draft.date
  })

  if (!added) return

  draft.title = ''
  draft.amount = ''
  draft.date = todayISO()

  const options = getCategoriesByType(draft.type).map(category => category.name)
  if (!options.includes(draft.category)) {
    draft.category = options[0] ?? ''
  }
}

function formatSignedAmount(transaction: Transaction) {
  const sign = transaction.type === 'income' ? '+' : '-'

  return `${sign}${formatCurrency(transaction.amount)}`
}
</script>

<style scoped lang="scss">
.money-page {
  padding: clamp(18px, 4vw, 34px) clamp(16px, 4vw, 28px) 64px;
}

.page-shell {
  display: grid;
  gap: clamp(18px, 3vw, 26px);
  width: min(100%, 760px);
  margin: 0 auto;
}

.page-heading,
.summary-card {
  scroll-margin-top: 88px;
}

.eyebrow {
  margin: 0;
  font-size: 0.68rem;
  font-weight: 650;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--mm-muted);
}

.page-title {
  margin: 6px 0 0;
  font-size: clamp(1.55rem, 4.5vw, 2.1rem);
  font-weight: 650;
  letter-spacing: -0.035em;
  line-height: 1.1;
}

.page-subtitle {
  max-width: 46ch;
  margin: 8px 0 0;
  color: var(--mm-muted);
  font-size: 0.92rem;
  line-height: 1.5;
}

.balance-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: clamp(18px, 4vw, 24px);
  border: 1px solid var(--mm-border);
  border-radius: var(--mm-radius-lg);
  color: var(--mm-ink);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.98),
      rgba(250, 250, 250, 0.98)
    ),
    var(--mm-surface);
  box-shadow: 0 22px 44px -38px rgba(24, 24, 27, 0.5);
}

.balance-card::before {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 3px;
  background: linear-gradient(
    90deg,
    var(--mm-primary),
    rgba(15, 118, 110, 0.15)
  );
  content: '';
  pointer-events: none;
}

.balance-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.balance-card__heading {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.balance-card__icon {
  display: grid;
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 14px;
  color: var(--mm-primary);
  background: rgba(15, 118, 110, 0.08);
}

.balance-card__label {
  margin: 2px 0 0;
  color: var(--mm-muted);
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.balance-card__caption {
  margin: 4px 0 0;
  color: #52525b;
  font-size: 0.8rem;
  line-height: 1.4;
}

.balance-card__pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border: 1px solid var(--mm-border);
  border-radius: 999px;
  background: #fafafa;
  color: var(--mm-muted);
  font-size: 0.68rem;
  font-weight: 550;
}

.balance-card__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.12);
  animation: mm-pulse 2.6s ease-in-out infinite;
}

.balance-card__amount {
  margin: 18px 0 0;
  font-size: clamp(2rem, 6.5vw, 2.8rem);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.04em;
  line-height: 1;
}

.balance-card__amount.is-negative {
  color: var(--mm-expense);
}

.balance-card__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 18px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--mm-border);
  color: var(--mm-muted);
  font-size: 0.76rem;
}

.balance-card__meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.balance-card__meta .q-icon {
  color: var(--mm-primary);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.summary-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--mm-border);
  border-radius: var(--mm-radius);
  background: var(--mm-surface);
  box-shadow: 0 18px 36px -32px rgba(24, 24, 27, 0.4);
}

.summary-card__icon {
  display: grid;
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
}

.summary-card--income .summary-card__icon {
  color: var(--mm-income);
  background: var(--mm-income-soft);
}

.summary-card--expense .summary-card__icon {
  color: var(--mm-expense);
  background: var(--mm-expense-soft);
}

.summary-card__label {
  margin: 2px 0 0;
  color: var(--mm-muted);
  font-size: 0.68rem;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.summary-card__amount {
  margin: 6px 0 0;
  font-size: clamp(1rem, 3.4vw, 1.2rem);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.summary-card--income .summary-card__amount {
  color: var(--mm-income);
}

.summary-card--expense .summary-card__amount {
  color: var(--mm-expense);
}

.panel {
  padding: clamp(16px, 3.5vw, 22px);
  border: 1px solid var(--mm-border);
  border-radius: 24px;
  background: var(--mm-surface);
  box-shadow: 0 22px 44px -38px rgba(24, 24, 27, 0.5);
}

.panel--list {
  padding-bottom: 8px;
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.panel__title {
  margin: 4px 0 0;
  font-size: 1.05rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.panel__head-icon {
  color: var(--mm-primary);
}

.quick-form {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.type-switch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 4px;
  border-radius: 14px;
  background: #f4f4f5;
}

.type-switch--compact {
  margin-bottom: 2px;
}

.type-switch__option {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 10px;
  border: 0;
  border-radius: 11px;
  color: var(--mm-muted);
  background: transparent;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  transition:
    transform 0.18s ease,
    background-color 0.18s ease,
    color 0.18s ease,
    box-shadow 0.18s ease;
}

.type-switch__option:active {
  transform: scale(0.98);
}

.type-switch__option.is-active {
  background: var(--mm-surface);
  box-shadow: 0 1px 2px rgba(9, 9, 11, 0.08);
}

.type-switch__option.is-active--income {
  color: var(--mm-income);
}

.type-switch__option.is-active--expense {
  color: var(--mm-expense);
}

.field :deep(.q-field__control) {
  min-height: 46px;
  border-radius: 14px;
  background: #fafafa;
}

.field :deep(.q-field--outlined .q-field__control::before) {
  border-color: var(--mm-border);
  border-style: solid;
}

.field :deep(.q-field--outlined .q-field__control::after) {
  border-style: solid;
}

.field :deep(.q-field--outlined.q-field--readonly .q-field__control::before) {
  border-style: solid;
}

.field :deep(.q-field__native) {
  font-variant-numeric: tabular-nums;
}

.field :deep(.q-field__label) {
  color: var(--mm-muted);
  font-size: 0.82rem;
}

.date-field :deep(.q-field__native),
.date-field :deep(.q-field__input) {
  cursor: pointer;
}

.date-field__icon {
  color: var(--mm-primary);
}

.mm-date-picker {
  border-radius: 18px;
}

.field-row {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 10px;
}

.category-hint {
  margin: -2px 2px 0;
  color: var(--mm-muted);
  font-size: 0.72rem;
  line-height: 1.4;
}

.category-hint__action {
  color: #3f3f46;
  font-weight: 600;
}

.category-selected {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.category-option__avatar {
  min-width: 34px;
  padding-right: 8px;
}

.category-icon {
  display: inline-grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border-radius: 10px;
  color: var(--mm-muted);
  background: #f4f4f5;
}

.category-icon :deep(svg) {
  display: block;
  width: 18px;
  height: 18px;
}

.category-icon--small {
  width: 28px;
  height: 28px;
  border-radius: 9px;
}

.category-icon.is-income {
  color: var(--mm-income);
  background: var(--mm-income-soft);
}

.category-icon.is-expense {
  color: var(--mm-expense);
  background: var(--mm-expense-soft);
}

.submit-btn {
  height: 46px;
  border-radius: 14px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.submit-btn :deep(.q-btn__content) {
  gap: 6px;
}

.count-badge {
  display: grid;
  min-width: 28px;
  height: 26px;
  padding: 0 8px;
  place-items: center;
  border-radius: 999px;
  background: #f4f4f5;
  color: var(--mm-muted);
  font-size: 0.72rem;
  font-weight: 650;
}

.tx-list {
  position: relative;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}

.tx-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 10px;
  padding: 13px 0;
  border-top: 1px solid var(--mm-border);
}

.tx-item:first-child {
  border-top: 0;
}

.tx-item__icon {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
}

.tx-item__icon :deep(svg) {
  width: 18px;
  height: 18px;
}

.tx-item__icon.is-income {
  color: var(--mm-income);
  background: var(--mm-income-soft);
}

.tx-item__icon.is-expense {
  color: var(--mm-expense);
  background: var(--mm-expense-soft);
}

.tx-item__body {
  min-width: 0;
}

.tx-item__title {
  margin: 0;
  overflow: hidden;
  color: var(--mm-ink);
  font-size: 0.88rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tx-item__meta {
  margin: 3px 0 0;
  color: var(--mm-muted);
  font-size: 0.72rem;
}

.tx-item__amount {
  font-family: var(--mm-font-mono);
  font-size: 0.78rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.tx-item__amount.is-income {
  color: var(--mm-income);
}

.tx-item__amount.is-expense {
  color: var(--mm-expense);
}

.tx-item__delete {
  color: #a1a1aa;
}

.tx-item__delete:hover {
  color: var(--mm-expense);
  background: var(--mm-expense-soft);
}

.category-dialog {
  width: min(100%, 420px);
  border-radius: 22px;
}

.category-dialog__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 8px;
}

.category-dialog__title {
  margin: 4px 0 0;
  font-size: 1.1rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.category-dialog__body {
  display: grid;
  gap: 14px;
  padding-top: 0;
}

.category-dialog__type,
.category-dialog__label {
  margin: 0;
  color: var(--mm-muted);
  font-size: 0.76rem;
}

.category-dialog__label {
  margin-bottom: 8px;
  font-weight: 600;
}

.icon-picker {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

.icon-picker__option {
  display: grid;
  place-items: center;
  min-height: 44px;
  padding: 0;
  border: 1px solid var(--mm-border);
  border-radius: 12px;
  background: #fafafa;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    transform 0.18s ease;
}

.icon-picker__option:hover {
  border-color: #d4d4d8;
}

.icon-picker__option:active {
  transform: scale(0.98);
}

.icon-picker__option.is-selected {
  border-color: rgba(15, 118, 110, 0.45);
  background: #f0fdfa;
  box-shadow: inset 0 0 0 1px rgba(15, 118, 110, 0.25);
}

.category-dialog__error {
  margin: 0;
  color: var(--mm-expense);
  font-size: 0.76rem;
}

.category-dialog__actions {
  padding: 0 16px 16px;
}

.tx-enter-active,
.tx-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.tx-enter-from,
.tx-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.tx-leave-active {
  position: absolute;
  right: 0;
  left: 0;
}

.empty-state {
  display: grid;
  justify-items: center;
  gap: 6px;
  margin-top: 14px;
  padding: 30px 16px;
  border: 1px dashed var(--mm-border);
  border-radius: 18px;
  text-align: center;
}

.empty-state .q-icon {
  color: #a1a1aa;
}

.empty-state__title {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
}

.empty-state__text {
  margin: 0;
  color: var(--mm-muted);
  font-size: 0.78rem;
}

@keyframes mm-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }

  50% {
    opacity: 0.55;
    transform: scale(0.82);
  }
}

@media (max-width: 520px) {
  .summary-grid {
    gap: 10px;
  }

  .summary-card {
    flex-direction: column;
    gap: 10px;
    padding: 14px;
  }

  .field-row {
    grid-template-columns: 1fr;
  }

  .icon-picker {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .balance-card__dot {
    animation: none;
  }

  .tx-enter-active,
  .tx-leave-active,
  .type-switch__option,
  .icon-picker__option {
    transition: none;
  }
}
</style>
