<template>
  <q-page class="money-page">
    <div class="page-shell">
      <header id="overview" class="page-heading">
        <div class="page-heading__brand">
          <h1 class="page-title">
            <span
              class="page-title__logo"
              aria-hidden="true"
              v-html="APP_LOGO_SVG"
            />
            <span class="page-title__text">{{ t('app.title') }}</span>
          </h1>
          <span class="eyebrow page-heading__eyebrow">{{
            t('overview.eyebrow')
          }}</span>
        </div>

        <div class="page-heading__copy">
          <p class="page-heading__tagline">{{ t('overview.title') }}</p>
          <p class="page-subtitle">
            {{ t('overview.subtitle') }}
          </p>
        </div>
      </header>

      <section
        class="balance-card"
        :aria-label="t('overview.totalBalanceAria', { account: accountLabel })"
      >
        <div class="balance-card__top">
          <div class="balance-card__heading">
            <span class="balance-card__icon">
              <q-icon name="account_balance_wallet" size="20px" />
            </span>
            <div>
              <p class="balance-card__label">{{
                t('overview.totalBalance')
              }}</p>
              <p class="balance-card__caption">
                {{ t('overview.allTimeBalanceIn', { account: accountLabel }) }}
              </p>
            </div>
          </div>

          <AccountSwitcher @delete="requestAccountDelete" />
        </div>

        <p class="balance-card__amount" :class="{ 'is-negative': balance < 0 }">
          {{ formatCurrency(balance) }}
        </p>
      </section>

      <section class="summary-grid">
        <button
          id="income"
          type="button"
          class="summary-card summary-card--income"
          :aria-label="
            t('overview.addIncomeAria', {
              month: selectedMonthLabel,
              amount: formatCurrency(monthTotals.income)
            })
          "
          @click="handleOpenTransaction('income')"
        >
          <span class="summary-card__icon">
            <q-icon name="south_west" size="20px" />
          </span>
          <div>
            <p class="summary-card__label">{{ t('common.income') }}</p>
            <p class="summary-card__amount">
              {{ formatCurrency(monthTotals.income) }}
            </p>
            <p class="summary-card__caption">{{ selectedMonthLabel }}</p>
          </div>
        </button>

        <button
          id="expenses"
          type="button"
          class="summary-card summary-card--expense"
          :aria-label="
            t('overview.addExpenseAria', {
              month: selectedMonthLabel,
              amount: formatCurrency(monthTotals.expense)
            })
          "
          @click="handleOpenTransaction('expense')"
        >
          <span class="summary-card__icon">
            <q-icon name="north_east" size="20px" />
          </span>
          <div>
            <p class="summary-card__label">{{ t('common.expenses') }}</p>
            <p class="summary-card__amount">
              {{ formatCurrency(monthTotals.expense) }}
            </p>
            <p class="summary-card__caption">{{ selectedMonthLabel }}</p>
          </div>
        </button>
      </section>

      <ActivityPanel
        v-show="activeView === 'activity'"
        :month-key="selectedMonth"
        :account-id="currentAccountId"
        :transactions="monthTransactions"
        @edit="handleEditTransaction"
        @delete="requestDelete"
      />

      <SpendingBreakdownPanel
        v-show="activeView === 'categories'"
        :month-key="selectedMonth"
      />

      <DailySpendingPanel
        v-show="activeView === 'daily'"
        :month-key="selectedMonth"
      />

      <MonthlyTrendPanel
        v-show="activeView === 'trend'"
        :month-key="selectedMonth"
      />

      <p class="storage-note">
        <q-icon name="save" size="15px" />
        <span>
          {{ t('overview.storageNote') }}
        </span>
      </p>
    </div>

    <ViewSwitcher />

    <q-page-sticky
      position="bottom-right"
      :offset="[20, 0]"
      class="quick-fab-sticky"
    >
      <q-fab
        v-model="isQuickActionsOpen"
        vertical-actions-align="right"
        direction="up"
        color="primary"
        icon="add"
        active-icon="close"
        size="lg"
        class="quick-fab"
        :aria-label="t('overview.quickActionsAria')"
      >
        <q-fab-action
          class="quick-fab__action"
          icon="receipt_long"
          :label="t('overview.newTransaction')"
          label-position="left"
          @click="handleNewTransaction"
        />

        <q-fab-action
          class="quick-fab__action"
          icon="autorenew"
          :label="t('overview.recurring')"
          label-position="left"
          @click="handleManageRecurring"
        />

        <q-fab-action
          class="quick-fab__action"
          icon="category"
          :label="t('overview.categories')"
          label-position="left"
          @click="handleManageCategories"
        />

        <q-fab-action
          class="quick-fab__action"
          icon="file_download"
          :label="t('overview.exportData')"
          label-position="left"
          @click="handleExportData"
        />
      </q-fab>
    </q-page-sticky>

    <TransactionDialog @created="selectMonth" @updated="selectMonth" />
    <RecurringManagerDialog />
    <RecurringDialog />
    <CategoryManagerDialog />
    <CategoryDialog />
    <AccountDialog />
    <ExportDialog />

    <DeleteTransactionDialog
      :transaction="transactionToDelete"
      @close="transactionToDelete = null"
      @confirm="confirmDelete"
    />

    <DeleteAccountDialog
      :account="accountToDelete"
      @close="accountToDelete = null"
      @confirm="confirmAccountDelete"
    />
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AccountDialog from '@/components/AccountDialog.vue'
import AccountSwitcher from '@/components/AccountSwitcher.vue'
import ActivityPanel from '@/components/ActivityPanel.vue'
import CategoryDialog from '@/components/CategoryDialog.vue'
import CategoryManagerDialog from '@/components/CategoryManagerDialog.vue'
import DailySpendingPanel from '@/components/DailySpendingPanel.vue'
import DeleteAccountDialog from '@/components/DeleteAccountDialog.vue'
import DeleteTransactionDialog from '@/components/DeleteTransactionDialog.vue'
import ExportDialog from '@/components/ExportDialog.vue'
import MonthlyTrendPanel from '@/components/MonthlyTrendPanel.vue'
import RecurringDialog from '@/components/RecurringDialog.vue'
import RecurringManagerDialog from '@/components/RecurringManagerDialog.vue'
import SpendingBreakdownPanel from '@/components/SpendingBreakdownPanel.vue'
import TransactionDialog from '@/components/TransactionDialog.vue'
import ViewSwitcher from '@/components/ViewSwitcher.vue'
import { useActiveView } from '@/composables/useActiveView'
import { useCategoryDialog } from '@/composables/useCategoryDialog'
import { useExportDialog } from '@/composables/useExportDialog'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useRecurringDialog } from '@/composables/useRecurringDialog'
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
import { useSelectedMonth } from '@/composables/useSelectedMonth'
import { useTransactionDialog } from '@/composables/useTransactionDialog'
import type { Account, Transaction, TransactionType } from '@/types/transaction'
import { formatCurrency, formatMonthLabel } from '@/utils/format'
import { APP_LOGO_SVG } from '@/constants/logo'

const { t } = useI18n()

const {
  currentAccount,
  currentAccountId,
  balance,
  getMonthTotals,
  getTransactionsByMonth,
  removeTransaction,
  removeAccount
} = useMoneyManager()

const { openCategoryManager } = useCategoryDialog()

const { openRecurringManager } = useRecurringDialog()
const { removeRecurringByAccount } = useRecurringTransactions()

const { openExportDialog } = useExportDialog()

const { activeView } = useActiveView()

const { selectedMonth, selectMonth } = useSelectedMonth()

const { draft, openTransactionDialog, openEditTransaction } =
  useTransactionDialog()

const isQuickActionsOpen = ref(false)
const transactionToDelete = ref<Transaction | null>(null)
const accountToDelete = ref<Account | null>(null)

const selectedMonthLabel = computed(() => formatMonthLabel(selectedMonth.value))

const accountLabel = computed(
  () => currentAccount.value?.name ?? t('common.thisAccount')
)

const monthTransactions = computed(() => {
  return getTransactionsByMonth(selectedMonth.value)
})

const monthTotals = computed(() => getMonthTotals(selectedMonth.value))

watch(currentAccountId, () => {
  transactionToDelete.value = null
  accountToDelete.value = null
})

watch(activeView, () => {
  isQuickActionsOpen.value = false
})

function handleNewTransaction() {
  isQuickActionsOpen.value = false
  openTransactionDialog()
}

function handleOpenTransaction(type: TransactionType) {
  isQuickActionsOpen.value = false
  openTransactionDialog(type)
}

function handleManageRecurring() {
  isQuickActionsOpen.value = false
  openRecurringManager()
}

function handleManageCategories() {
  isQuickActionsOpen.value = false
  openCategoryManager(draft.type)
}

function handleExportData() {
  isQuickActionsOpen.value = false
  openExportDialog()
}

function handleEditTransaction(transaction: Transaction) {
  isQuickActionsOpen.value = false
  openEditTransaction(transaction)
}

function requestDelete(transaction: Transaction) {
  transactionToDelete.value = transaction
}

function confirmDelete() {
  if (!transactionToDelete.value) return

  removeTransaction(transactionToDelete.value.id)
  transactionToDelete.value = null
}

function requestAccountDelete(account: Account) {
  accountToDelete.value = account
}

function confirmAccountDelete() {
  if (!accountToDelete.value) return

  const deletedId = accountToDelete.value.id
  const removed = removeAccount(deletedId)
  if (removed) {
    removeRecurringByAccount(deletedId)
  }
  accountToDelete.value = null
}
</script>

<style scoped lang="scss" src="../css/pages/index-page.scss"></style>
