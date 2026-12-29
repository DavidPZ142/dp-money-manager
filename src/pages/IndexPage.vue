<template>
  <q-page class="money-page">
    <div class="page-shell">
      <header id="overview" class="page-heading">
        <div class="page-heading__brand">
          <h1 class="page-title">
            <AppLogo />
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
        :class="{ 'is-peeking': isPeekingAllAccounts }"
        :aria-label="
          isPeekingAllAccounts
            ? t('overview.allAccountsTotal')
            : t('overview.totalBalanceAria', { account: accountLabel })
        "
      >
        <div class="balance-card__top">
          <div class="balance-card__heading">
            <span class="balance-card__icon">
              <q-icon
                :name="
                  isPeekingAllAccounts
                    ? 'account_balance'
                    : 'account_balance_wallet'
                "
                size="20px"
              />
            </span>
            <div>
              <p class="balance-card__label">
                {{
                  isPeekingAllAccounts
                    ? t('overview.allAccountsTotal')
                    : t('overview.totalBalance')
                }}
              </p>
              <p class="balance-card__caption">
                {{
                  isPeekingAllAccounts
                    ? t('overview.allAccountsCount', { count: accounts.length })
                    : t('overview.allTimeBalanceIn', { account: accountLabel })
                }}
              </p>
            </div>
          </div>

          <AccountSwitcher @delete="requestAccountDelete" />
        </div>

        <div
          class="balance-card__hold-area"
          :class="{ 'is-holdable': hasMultipleAccounts }"
          :role="hasMultipleAccounts ? 'button' : undefined"
          :tabindex="hasMultipleAccounts ? 0 : undefined"
          :aria-label="
            hasMultipleAccounts
              ? t('overview.allAccountsPeekAria', {
                  amount: formatCurrency(totalAllAccountsBalance)
                })
              : undefined
          "
          @pointerdown="startBalancePeek"
          @pointerup="endBalancePeek"
          @pointerleave="endBalancePeek"
          @pointercancel="endBalancePeek"
          @contextmenu.prevent
          @keydown.space.prevent="showBalancePeekNow"
          @keydown.enter.prevent="showBalancePeekNow"
          @keyup.space="endBalancePeek"
          @keyup.enter="endBalancePeek"
          @blur="endBalancePeek"
        >
          <div class="balance-card__amount-row">
            <p
              class="balance-card__amount"
              :class="{ 'is-negative': displayedBalance < 0 }"
            >
              {{ formatCurrency(displayedBalance) }}
            </p>

            <span
              v-if="hasMultipleAccounts && !isPeekingAllAccounts"
              class="balance-card__hint"
              aria-hidden="true"
            >
              <q-icon name="touch_app" size="14px" />
              <span>{{ t('overview.holdForTotal') }}</span>
            </span>
          </div>

          <div
            v-if="isPeekingAllAccounts && hasMultipleAccounts"
            class="balance-card__breakdown"
          >
            <div
              v-for="item in accountBreakdown"
              :key="item.id"
              class="balance-card__breakdown-pill"
            >
              <span class="balance-card__breakdown-name">{{ item.name }}</span>
              <span
                class="balance-card__breakdown-amount"
                :class="{ 'is-negative': item.balance < 0 }"
              >
                {{ formatCurrency(item.balance) }}
              </span>
            </div>
          </div>
        </div>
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

      <aside class="storage-note" :aria-label="t('overview.storageNoteTitle')">
        <span class="storage-note__icon" aria-hidden="true">
          <q-icon name="shield" size="18px" />
        </span>
        <div class="storage-note__body">
          <p class="storage-note__title">
            {{ t('overview.storageNoteTitle') }}
          </p>
          <p class="storage-note__text">
            {{ t('overview.storageNote') }}
          </p>
          <div class="storage-note__chips">
            <span class="storage-note__chip">
              <q-icon name="file_download" size="13px" aria-hidden="true" />
              {{ t('overview.storageNoteExport') }}
            </span>
            <span class="storage-note__chip">
              <q-icon name="save" size="13px" aria-hidden="true" />
              {{ t('overview.storageNoteBackup') }}
            </span>
            <span class="storage-note__chip">
              <q-icon name="schedule" size="13px" aria-hidden="true" />
              {{ t('overview.storageNoteAutoBackup') }}
            </span>
          </div>
        </div>
      </aside>
    </div>

    <ViewSwitcher />

    <transition name="quick-fab-fade">
      <div
        v-if="isQuickActionsOpen"
        class="quick-fab-backdrop"
        aria-hidden="true"
        @click="isQuickActionsOpen = false"
      />
    </transition>

    <q-page-sticky
      position="bottom-right"
      :offset="[20, 0]"
      class="quick-fab-sticky"
    >
      <q-fab
        v-model="isQuickActionsOpen"
        vertical-actions-align="right"
        direction="up"
        icon="add"
        active-icon="close"
        padding="0"
        class="quick-fab"
        :aria-label="t('overview.quickActionsAria')"
      >
        <q-fab-action
          class="quick-fab__action"
          icon="receipt_long"
          external-label
          :label="t('overview.newTransaction')"
          label-position="left"
          @click="handleNewTransaction"
        />

        <q-fab-action
          class="quick-fab__action"
          icon="swap_horiz"
          external-label
          :label="t('overview.transfer')"
          label-position="left"
          @click="handleTransfer"
        />

        <q-fab-action
          class="quick-fab__action"
          icon="autorenew"
          external-label
          :label="t('overview.recurring')"
          label-position="left"
          @click="handleManageRecurring"
        />

        <q-fab-action
          class="quick-fab__action"
          icon="category"
          external-label
          :label="t('overview.categories')"
          label-position="left"
          @click="handleManageCategories"
        />

        <q-fab-action
          class="quick-fab__action"
          icon="file_download"
          external-label
          :label="t('overview.exportData')"
          label-position="left"
          @click="handleExportData"
        />
      </q-fab>
    </q-page-sticky>

    <TransactionDialog
      @created="handleTransactionCreated"
      @updated="selectMonth"
    />
    <TransactionLogoOverlay ref="logoOverlayRef" />
    <TransferDialog @transferred="selectMonth" />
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
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AccountDialog from '@/components/AccountDialog.vue'
import AccountSwitcher from '@/components/AccountSwitcher.vue'
import ActivityPanel from '@/components/ActivityPanel.vue'
import AppLogo from '@/components/AppLogo.vue'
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
import TransactionLogoOverlay from '@/components/TransactionLogoOverlay.vue'
import TransferDialog from '@/components/TransferDialog.vue'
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
import { useTransferDialog } from '@/composables/useTransferDialog'
import type { Account, Transaction, TransactionType } from '@/types/transaction'
import { formatCurrency, formatMonthLabel } from '@/utils/format'

const { t } = useI18n()

const {
  accounts,
  currentAccount,
  currentAccountId,
  balance,
  totalAllAccountsBalance,
  getAccountBalance,
  getMonthTotals,
  getTransactionsByMonth,
  removeTransaction,
  removeAccount
} = useMoneyManager()

const { openTransferDialog } = useTransferDialog()

const { openCategoryManager } = useCategoryDialog()

const { openRecurringManager } = useRecurringDialog()
const { removeRecurringByAccount } = useRecurringTransactions()

const { openExportDialog } = useExportDialog()

const { activeView } = useActiveView()

const { selectedMonth, selectMonth } = useSelectedMonth()

const { draft, openTransactionDialog, openEditTransaction } =
  useTransactionDialog()

const logoOverlayRef = ref<InstanceType<typeof TransactionLogoOverlay> | null>(
  null
)
const isQuickActionsOpen = ref(false)
const transactionToDelete = ref<Transaction | null>(null)
const accountToDelete = ref<Account | null>(null)
const isPeekingAllAccounts = ref(false)
let peekTimer: number | null = null

const hasMultipleAccounts = computed(() => accounts.value.length > 1)

const displayedBalance = computed(() =>
  isPeekingAllAccounts.value && hasMultipleAccounts.value
    ? totalAllAccountsBalance.value
    : balance.value
)

const accountBreakdown = computed(() =>
  accounts.value.map(account => ({
    id: account.id,
    name: account.name,
    balance: getAccountBalance(account.id)
  }))
)

function clearPeekTimer() {
  if (peekTimer !== null) {
    window.clearTimeout(peekTimer)
    peekTimer = null
  }
}

function startBalancePeek() {
  if (!hasMultipleAccounts.value) return
  clearPeekTimer()
  peekTimer = window.setTimeout(() => {
    isPeekingAllAccounts.value = true
  }, 160)
}

function showBalancePeekNow() {
  if (!hasMultipleAccounts.value) return
  clearPeekTimer()
  isPeekingAllAccounts.value = true
}

function endBalancePeek() {
  clearPeekTimer()
  isPeekingAllAccounts.value = false
}

onBeforeUnmount(() => {
  clearPeekTimer()
})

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

function handleTransactionCreated(monthKey: string, type: TransactionType) {
  selectMonth(monthKey)
  logoOverlayRef.value?.play(type)
}

function handleNewTransaction() {
  isQuickActionsOpen.value = false
  openTransactionDialog()
}

function handleTransfer() {
  isQuickActionsOpen.value = false
  openTransferDialog()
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
