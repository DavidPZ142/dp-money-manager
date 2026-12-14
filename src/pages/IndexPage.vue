<template>
  <q-page class="money-page">
    <div class="page-shell">
      <header id="overview" class="page-heading">
        <div class="page-heading__text">
          <p class="eyebrow">Overview</p>
          <h1 class="page-title">Your money, in order</h1>
          <p class="page-subtitle">
            Track your balance, add transactions, and keep your finances clear.
          </p>
        </div>

        <section class="month-switcher" aria-label="Month selection">
          <div class="month-switcher__control">
            <q-btn
              flat
              round
              dense
              icon="chevron_left"
              class="month-switcher__arrow"
              aria-label="Previous month"
              @click="shiftSelectedMonth(-1)"
            />

            <q-btn
              v-if="canExpandMonthMenu"
              flat
              no-caps
              class="month-switcher__label"
            >
              <q-icon
                name="calendar_month"
                size="16px"
                class="month-switcher__calendar"
              />
              <span class="month-switcher__value">{{
                selectedMonthLabel
              }}</span>
              <q-icon
                name="expand_more"
                size="16px"
                class="month-switcher__chevron"
              />
              <q-menu
                anchor="bottom middle"
                self="top middle"
                class="month-menu"
              >
                <q-list padding class="month-menu__list">
                  <q-item
                    v-for="month in availableMonths"
                    :key="month"
                    clickable
                    v-close-popup
                    :active="month === selectedMonth"
                    active-class="month-menu__item--active"
                    class="month-menu__item"
                    @click="selectMonth(month)"
                  >
                    <q-item-section>
                      <q-item-label>{{ formatMonthLabel(month) }}</q-item-label>
                    </q-item-section>
                    <q-item-section v-if="month === currentMonth" side>
                      <span class="month-menu__badge">Current</span>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>

            <div
              v-else
              class="month-switcher__label month-switcher__label--static"
            >
              <q-icon
                name="calendar_month"
                size="16px"
                class="month-switcher__calendar"
              />
              <span class="month-switcher__value">{{
                selectedMonthLabel
              }}</span>
            </div>

            <q-btn
              flat
              round
              dense
              icon="chevron_right"
              class="month-switcher__arrow"
              aria-label="Next month"
              @click="shiftSelectedMonth(1)"
            />
          </div>

          <q-btn
            v-if="selectedMonth !== currentMonth"
            flat
            no-caps
            dense
            icon="today"
            label="This month"
            class="month-switcher__reset"
            @click="selectMonth(currentMonth)"
          />
        </section>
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
                All-time balance across every transaction
              </p>
            </div>
          </div>

          <span class="balance-card__pill">
            <span class="balance-card__dot" />
            All time
          </span>
        </div>

        <p class="balance-card__amount" :class="{ 'is-negative': balance < 0 }">
          {{ formatCurrency(balance) }}
        </p>
      </section>

      <section class="summary-grid">
        <article id="income" class="summary-card summary-card--income">
          <span class="summary-card__icon">
            <q-icon name="south_west" size="20px" />
          </span>
          <div>
            <p class="summary-card__label">Income</p>
            <p class="summary-card__amount">
              {{ formatCurrency(monthTotals.income) }}
            </p>
            <p class="summary-card__caption">{{ selectedMonthLabel }}</p>
          </div>
        </article>

        <article id="expenses" class="summary-card summary-card--expense">
          <span class="summary-card__icon">
            <q-icon name="north_east" size="20px" />
          </span>
          <div>
            <p class="summary-card__label">Expenses</p>
            <p class="summary-card__amount">
              {{ formatCurrency(monthTotals.expense) }}
            </p>
            <p class="summary-card__caption">{{ selectedMonthLabel }}</p>
          </div>
        </article>
      </section>

      <section class="panel panel--list">
        <div class="panel__head">
          <div>
            <p class="eyebrow">Activity</p>
            <h2 class="panel__title">Transactions</h2>
            <p class="panel__subtitle">
              {{ selectedMonthLabel }} ·
              {{ monthTransactions.length }}
              {{
                monthTransactions.length === 1 ? 'transaction' : 'transactions'
              }}
            </p>
          </div>
          <span class="count-badge">{{ monthTransactions.length }}</span>
        </div>

        <div class="activity-bar">
          <q-btn
            flat
            no-caps
            class="activity-toggle"
            :class="{ 'is-open': isActivityOpen }"
            :icon="isActivityOpen ? 'expand_less' : 'expand_more'"
            :label="isActivityOpen ? 'Hide activity' : 'Show activity'"
            :aria-expanded="isActivityOpen"
            aria-controls="activity-content"
            @click="toggleActivity"
          />
        </div>

        <div
          v-if="isActivityOpen"
          id="activity-content"
          class="activity-content"
        >
          <TransitionGroup
            v-if="visibleTransactions.length > 0"
            name="tx"
            tag="ul"
            class="tx-list"
          >
            <li
              v-for="transaction in visibleTransactions"
              :key="transaction.id"
              class="tx-item"
            >
              <span
                class="tx-item__icon"
                :class="
                  transaction.type === 'income' ? 'is-income' : 'is-expense'
                "
                aria-hidden="true"
                v-html="
                  getCategoryIcon(categoryIconOf(transaction.categoryId)).svg
                "
              />

              <div class="tx-item__body">
                <p class="tx-item__title">{{ transaction.title }}</p>
                <p class="tx-item__meta">
                  {{ categoryNameOf(transaction.categoryId) }} ·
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
                @click="requestDelete(transaction)"
              />
            </li>
          </TransitionGroup>

          <div v-else class="empty-state">
            <q-icon name="receipt_long" size="28px" />
            <p class="empty-state__title">
              No transactions in {{ selectedMonthLabel }}
            </p>
            <p class="empty-state__text">
              Add an income or expense to fill this month.
            </p>
          </div>

          <q-btn
            v-if="remainingCount > 0"
            flat
            no-caps
            class="load-more"
            icon="expand_more"
            :label="`Load more (${remainingCount})`"
            @click="loadMore"
          />
        </div>
      </section>

      <p class="storage-note">
        <q-icon name="save" size="15px" />
        <span>
          Saved on this device. Clearing browser or app data will erase it.
        </span>
      </p>
    </div>

    <q-page-sticky position="bottom-right" :offset="[20, 20]">
      <q-fab
        v-model="isQuickActionsOpen"
        vertical-actions-align="right"
        direction="up"
        color="primary"
        icon="add"
        active-icon="close"
        size="lg"
        class="quick-fab"
        aria-label="Quick actions"
      >
        <q-fab-action
          color="primary"
          text-color="white"
          icon="receipt_long"
          label="New transaction"
          label-position="left"
          @click="openTransactionDialog"
        />

        <q-fab-action
          color="white"
          text-color="primary"
          icon="create_new_folder"
          label="Add category"
          label-position="left"
          @click="handleAddCategory"
        />
      </q-fab>
    </q-page-sticky>

    <q-dialog v-model="isTransactionDialogOpen">
      <q-card class="transaction-dialog">
        <q-card-section class="transaction-dialog__head">
          <div>
            <p class="eyebrow">Quick entry</p>
            <h3 class="transaction-dialog__title">New transaction</h3>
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

        <q-card-section class="transaction-dialog__body">
          <form
            class="quick-form quick-form--dialog"
            novalidate
            @submit.prevent="submitTransaction"
          >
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
              v-model="draft.categoryId"
              class="field"
              outlined
              :options="categoryOptions"
              label="Category"
              option-label="name"
              option-value="id"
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
                <div v-if="selectedCategory" class="category-selected">
                  <span
                    class="category-icon category-icon--small"
                    :class="
                      draft.type === 'income' ? 'is-income' : 'is-expense'
                    "
                    aria-hidden="true"
                    v-html="getCategoryIcon(selectedCategory.icon).svg"
                  />
                  <span>{{ selectedCategory.name }}</span>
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
              Need a new category? Open the + menu and choose
              <span class="category-hint__action">Add category</span>.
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
        </q-card-section>
      </q-card>
    </q-dialog>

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

    <q-dialog v-model="isDeleteDialogOpen">
      <q-card class="delete-dialog">
        <q-card-section class="delete-dialog__head">
          <div class="delete-dialog__heading">
            <span class="delete-dialog__icon">
              <q-icon name="delete_outline" size="20px" />
            </span>
            <div>
              <p class="eyebrow">Confirm deletion</p>
              <h3 class="delete-dialog__title">Delete this transaction?</h3>
            </div>
          </div>
          <q-btn
            flat
            round
            dense
            icon="close"
            v-close-popup
            aria-label="Cancel deletion"
          />
        </q-card-section>

        <q-card-section class="delete-dialog__body">
          <div v-if="transactionToDelete" class="delete-preview">
            <span
              class="tx-item__icon"
              :class="
                transactionToDelete.type === 'income'
                  ? 'is-income'
                  : 'is-expense'
              "
              aria-hidden="true"
              v-html="
                getCategoryIcon(categoryIconOf(transactionToDelete.categoryId))
                  .svg
              "
            />
            <div class="delete-preview__body">
              <p class="delete-preview__title">
                {{ transactionToDelete.title }}
              </p>
              <p class="delete-preview__meta">
                {{ categoryNameOf(transactionToDelete.categoryId) }} ·
                {{ formatDate(transactionToDelete.date) }}
              </p>
            </div>
            <span
              class="tx-item__amount"
              :class="
                transactionToDelete.type === 'income'
                  ? 'is-income'
                  : 'is-expense'
              "
            >
              {{ formatSignedAmount(transactionToDelete) }}
            </span>
          </div>

          <p class="delete-dialog__warning">
            This action cannot be undone. The transaction will be removed from
            your activity and your balance will update.
          </p>
        </q-card-section>

        <q-card-actions align="right" class="delete-dialog__actions">
          <q-btn flat no-caps label="Cancel" v-close-popup />
          <q-btn
            unelevated
            no-caps
            color="negative"
            icon="delete_outline"
            label="Delete transaction"
            @click="confirmDelete"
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
import {
  currentMonthKey,
  isoToEpoch,
  monthKeyFromEpoch,
  shiftMonthKey,
  todayISO
} from '@/utils/date'
import { formatCurrency, formatDate, formatMonthLabel } from '@/utils/format'

const PAGE_SIZE = 10

const {
  transactionMonths,
  availableMonths,
  balance,
  addTransaction,
  addCategory,
  getCategoriesByType,
  getCategoryById,
  getTransactionsByMonth,
  getMonthTotals,
  removeTransaction
} = useMoneyManager()

const { isCategoryDialogOpen, categoryDialogType, openCategoryDialog } =
  useCategoryDialog()

const currentMonth = currentMonthKey()
const selectedMonth = ref(currentMonth)
const isActivityOpen = ref(true)
const visibleCount = ref(PAGE_SIZE)

const draft = reactive({
  type: 'income' as TransactionType,
  title: '',
  amount: '',
  categoryId: null as number | null,
  date: todayISO()
})

const newCategoryName = ref('')
const newCategoryIcon = ref('other')
const categoryError = ref('')
const isTransactionDialogOpen = ref(false)
const isQuickActionsOpen = ref(false)
const transactionToDelete = ref<Transaction | null>(null)

const isDeleteDialogOpen = computed({
  get: () => transactionToDelete.value !== null,
  set: isOpen => {
    if (!isOpen) transactionToDelete.value = null
  }
})

const selectedMonthLabel = computed(() => formatMonthLabel(selectedMonth.value))

const canExpandMonthMenu = computed(() => transactionMonths.value.length > 1)

const monthTransactions = computed(() => {
  return getTransactionsByMonth(selectedMonth.value)
})

const visibleTransactions = computed(() => {
  return monthTransactions.value.slice(0, visibleCount.value)
})

const remainingCount = computed(() => {
  return Math.max(0, monthTransactions.value.length - visibleCount.value)
})

const monthTotals = computed(() => getMonthTotals(selectedMonth.value))

const selectedCategory = computed(() => {
  return draft.categoryId === null
    ? undefined
    : getCategoryById(draft.categoryId)
})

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
    draft.categoryId !== null &&
    draft.date.length > 0
  )
})

watch(
  () => draft.type,
  type => {
    const options = getCategoriesByType(type)

    if (!options.some(category => category.id === draft.categoryId)) {
      draft.categoryId = options[0]?.id ?? null
    }

    categoryError.value = ''
  },
  { immediate: true }
)

watch(selectedMonth, () => {
  visibleCount.value = PAGE_SIZE
})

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

function shiftSelectedMonth(delta: number) {
  selectedMonth.value = shiftMonthKey(selectedMonth.value, delta)
}

function selectMonth(monthKey: string) {
  selectedMonth.value = monthKey
}

function toggleActivity() {
  if (!isActivityOpen.value) {
    visibleCount.value = PAGE_SIZE
  }

  isActivityOpen.value = !isActivityOpen.value
}

function loadMore() {
  visibleCount.value += PAGE_SIZE
}

function categoryNameOf(categoryId: number) {
  return getCategoryById(categoryId)?.name ?? 'Uncategorized'
}

function categoryIconOf(categoryId: number) {
  return getCategoryById(categoryId)?.icon ?? 'other'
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
    draft.categoryId = created.id
  }

  isCategoryDialogOpen.value = false
}

function openTransactionDialog() {
  isQuickActionsOpen.value = false

  const options = getCategoriesByType(draft.type)

  if (!options.some(category => category.id === draft.categoryId)) {
    draft.categoryId = options[0]?.id ?? null
  }

  isTransactionDialogOpen.value = true
}

function handleAddCategory() {
  isQuickActionsOpen.value = false
  openCategoryDialog(draft.type)
}

function submitTransaction() {
  const dateEpoch = isoToEpoch(draft.date)

  if (!isDraftValid.value || dateEpoch === null || draft.categoryId === null) {
    return
  }

  const added = addTransaction({
    title: draft.title,
    amount: parsedAmount.value,
    type: draft.type,
    categoryId: draft.categoryId,
    date: dateEpoch
  })

  if (!added) return

  const createdMonth = monthKeyFromEpoch(dateEpoch)
  if (createdMonth !== selectedMonth.value) {
    selectedMonth.value = createdMonth
  }

  draft.title = ''
  draft.amount = ''
  draft.date = todayISO()

  const options = getCategoriesByType(draft.type)
  if (!options.some(category => category.id === draft.categoryId)) {
    draft.categoryId = options[0]?.id ?? null
  }

  isTransactionDialogOpen.value = false
}

function formatSignedAmount(transaction: Transaction) {
  const sign = transaction.type === 'income' ? '+' : '-'

  return `${sign}${formatCurrency(transaction.amount)}`
}

function requestDelete(transaction: Transaction) {
  transactionToDelete.value = transaction
}

function confirmDelete() {
  if (!transactionToDelete.value) return

  removeTransaction(transactionToDelete.value.id)
  transactionToDelete.value = null
}
</script>

<style scoped lang="scss">
.money-page {
  padding: clamp(18px, 4vw, 34px) clamp(16px, 4vw, 28px) 104px;
}

.page-shell {
  display: grid;
  gap: clamp(18px, 3vw, 26px);
  width: min(100%, 760px);
  margin: 0 auto;
}

.page-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-heading__text {
  min-width: 0;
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

.month-switcher {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.month-switcher__control {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px 6px;
  border: 1px solid var(--mm-border);
  border-radius: 999px;
  background: var(--mm-surface);
  box-shadow: 0 16px 32px -30px rgba(24, 24, 27, 0.45);
}

.month-switcher__arrow {
  border-radius: 999px;
  color: var(--mm-muted);
}

.month-switcher__arrow:hover {
  color: var(--mm-ink);
  background: #f4f5f7;
}

.month-switcher__label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 0 10px;
  border-radius: 999px;
  color: var(--mm-ink);
  font-size: 0.9rem;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.month-switcher__label :deep(.q-btn__content) {
  gap: 7px;
}

.month-switcher__calendar {
  color: var(--mm-primary);
}

.month-switcher__label--static {
  cursor: default;
}

.month-switcher__chevron {
  color: var(--mm-muted);
}

.month-switcher__value {
  max-width: min(52vw, 260px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.month-switcher__reset {
  min-height: 32px;
  padding: 0 14px 0 10px;
  border: 1px solid rgba(15, 118, 110, 0.28);
  border-radius: 999px;
  color: var(--mm-primary);
  background: rgba(15, 118, 110, 0.06);
  font-size: 0.74rem;
  font-weight: 650;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    transform 0.18s ease;
}

.month-switcher__reset :deep(.q-btn__content) {
  gap: 5px;
}

.month-switcher__reset:hover {
  border-color: rgba(15, 118, 110, 0.45);
  background: rgba(15, 118, 110, 0.1);
}

.month-switcher__reset:active {
  transform: scale(0.98);
}

.month-menu {
  border-radius: 16px;
  box-shadow: 0 24px 48px -28px rgba(24, 24, 27, 0.45);
}

.month-menu__list {
  min-width: 210px;
}

.month-menu__item {
  border-radius: 10px;
  font-size: 0.86rem;
}

.month-menu__item--active {
  color: var(--mm-primary);
  font-weight: 600;
}

.month-menu__badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--mm-income-soft);
  color: var(--mm-primary);
  font-size: 0.62rem;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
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

.summary-card__caption {
  margin: 4px 0 0;
  overflow: hidden;
  color: var(--mm-muted);
  font-size: 0.68rem;
  text-overflow: ellipsis;
  white-space: nowrap;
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

.panel__subtitle {
  margin: 4px 0 0;
  color: var(--mm-muted);
  font-size: 0.74rem;
}

.activity-bar {
  display: flex;
  margin-top: 14px;
}

.activity-toggle {
  width: 100%;
  height: 42px;
  padding: 0 14px;
  border: 1px solid var(--mm-border);
  border-radius: 14px;
  color: var(--mm-ink);
  background: var(--mm-surface);
  font-size: 0.8rem;
  font-weight: 650;
  letter-spacing: -0.01em;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    color 0.18s ease;
}

.activity-toggle :deep(.q-btn__content) {
  gap: 6px;
}

.activity-toggle:hover {
  border-color: rgba(15, 118, 110, 0.35);
  color: var(--mm-primary);
  background: rgba(15, 118, 110, 0.05);
}

.activity-toggle.is-open {
  color: var(--mm-muted);
  background: #f7f8f9;
}

.activity-content {
  margin-top: 12px;
}

.load-more {
  width: 100%;
  height: 42px;
  margin-top: 10px;
  border: 1px dashed var(--mm-border);
  border-radius: 14px;
  color: var(--mm-muted);
  font-size: 0.78rem;
  font-weight: 600;
}

.load-more:hover {
  color: var(--mm-ink);
  background: #fafafa;
}

.quick-form {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.quick-form--dialog {
  margin-top: 0;
}

.quick-fab {
  box-shadow: 0 18px 30px -12px rgba(15, 118, 110, 0.55);
}

.quick-fab :deep(.q-fab__icon-holder) {
  transition: transform 0.22s ease;
}

.quick-fab :deep(.q-fab__label) {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--mm-surface);
  color: var(--mm-ink);
  box-shadow: 0 10px 24px -14px rgba(24, 24, 27, 0.45);
  font-size: 0.78rem;
  font-weight: 600;
}

.quick-fab :deep(.q-fab__actions .q-fab__action) {
  box-shadow: 0 12px 24px -16px rgba(24, 24, 27, 0.5);
}

.storage-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin: 0;
  padding: 0 2px;
  color: var(--mm-muted);
  font-size: 0.72rem;
  line-height: 1.5;
}

.storage-note .q-icon {
  flex: 0 0 auto;
  margin-top: 1px;
  color: var(--mm-primary);
}

.transaction-dialog {
  width: min(100%, 460px);
  border-radius: 22px;
}

.transaction-dialog__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 8px;
}

.transaction-dialog__title {
  margin: 4px 0 0;
  font-size: 1.1rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.transaction-dialog__body {
  padding-top: 0;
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

.delete-dialog {
  width: min(100%, 420px);
  border-radius: 22px;
}

.delete-dialog__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 8px;
}

.delete-dialog__heading {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.delete-dialog__icon {
  display: grid;
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 14px;
  color: var(--mm-expense);
  background: var(--mm-expense-soft);
}

.delete-dialog__title {
  margin: 4px 0 0;
  font-size: 1.1rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.delete-dialog__body {
  display: grid;
  gap: 14px;
  padding-top: 0;
}

.delete-preview {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--mm-border);
  border-radius: 16px;
  background: #fafafa;
}

.delete-preview__body {
  min-width: 0;
}

.delete-preview__title {
  margin: 0;
  overflow: hidden;
  color: var(--mm-ink);
  font-size: 0.88rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delete-preview__meta {
  margin: 3px 0 0;
  color: var(--mm-muted);
  font-size: 0.72rem;
}

.delete-dialog__warning {
  margin: 0;
  color: var(--mm-muted);
  font-size: 0.78rem;
  line-height: 1.5;
}

.delete-dialog__actions {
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

@media (max-width: 640px) {
  .page-heading {
    flex-direction: column;
    align-items: stretch;
  }

  .month-switcher {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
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
  .icon-picker__option,
  .month-switcher__reset,
  .activity-toggle,
  .quick-fab :deep(.q-fab__icon-holder) {
    transition: none;
  }
}
</style>
