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
          <span class="balance-card__label">Total balance</span>
          <span class="balance-card__pill">
            <span class="balance-card__dot" />
            Available balance
          </span>
        </div>

        <p class="balance-card__amount" :class="{ 'is-negative': balance < 0 }">
          {{ formatCurrency(balance) }}
        </p>

        <div class="balance-card__footer">
          <q-icon name="trending_up" size="16px" />
          <span>
            Income {{ formatCurrency(totalIncome) }} · Expenses
            {{ formatCurrency(totalExpenses) }}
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
              class="field"
              outlined
              type="date"
              label="Date"
              stack-label
            />
          </div>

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
            >
              <q-icon
                :name="
                  transaction.type === 'income' ? 'south_west' : 'north_east'
                "
                size="18px"
              />
            </span>

            <div class="tx-item__body">
              <p class="tx-item__title">{{ transaction.title }}</p>
              <p class="tx-item__meta">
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
  </q-page>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { Transaction, TransactionType } from '@/types/transaction'
import { formatCurrency, formatDate, todayISO } from '@/utils/format'

const {
  transactions,
  totalIncome,
  totalExpenses,
  balance,
  addTransaction,
  removeTransaction
} = useMoneyManager()

const draft = reactive({
  type: 'income' as TransactionType,
  title: '',
  amount: '',
  date: todayISO()
})

const parsedAmount = computed(() => {
  return Number.parseFloat(String(draft.amount).replace(',', '.'))
})

const isDraftValid = computed(() => {
  return (
    draft.title.trim().length > 0 &&
    Number.isFinite(parsedAmount.value) &&
    parsedAmount.value > 0 &&
    draft.date.length > 0
  )
})

function submitTransaction() {
  if (!isDraftValid.value) return

  const added = addTransaction({
    title: draft.title,
    amount: parsedAmount.value,
    type: draft.type,
    date: draft.date
  })

  if (!added) return

  draft.title = ''
  draft.amount = ''
  draft.date = todayISO()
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
  padding: clamp(20px, 4vw, 26px);
  border-radius: var(--mm-radius-lg);
  color: #fafafa;
  background: linear-gradient(155deg, #202024 0%, #141416 58%, #101012 100%);
  box-shadow: 0 30px 60px -34px rgba(9, 9, 11, 0.75);
}

.balance-card::before {
  position: absolute;
  top: -80px;
  right: -40px;
  z-index: -1;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(45, 212, 191, 0.28),
    transparent 68%
  );
  content: '';
  pointer-events: none;
}

.balance-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.balance-card__label {
  font-size: 0.78rem;
  font-weight: 550;
  letter-spacing: 0.02em;
  color: #d4d4d8;
}

.balance-card__pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: #d4d4d8;
  font-size: 0.68rem;
  font-weight: 550;
}

.balance-card__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.16);
  animation: mm-pulse 2.6s ease-in-out infinite;
}

.balance-card__amount {
  margin: 18px 0 0;
  font-size: clamp(2.2rem, 7vw, 3rem);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.04em;
  line-height: 1;
}

.balance-card__amount.is-negative {
  color: #fda4af;
}

.balance-card__footer {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
  color: #a1a1aa;
  font-size: 0.76rem;
}

.balance-card__footer .q-icon {
  color: #4ade80;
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
}

.field :deep(.q-field--outlined.q-field--focused .q-field__control::after) {
  border-color: var(--mm-primary);
}

.field :deep(.q-field__native) {
  font-variant-numeric: tabular-nums;
}

.field :deep(.q-field__label) {
  color: var(--mm-muted);
  font-size: 0.82rem;
}

.field-row {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 10px;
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
}

@media (prefers-reduced-motion: reduce) {
  .balance-card__dot {
    animation: none;
  }

  .tx-enter-active,
  .tx-leave-active {
    transition: none;
  }
}
</style>
