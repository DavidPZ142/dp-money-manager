<template>
  <q-page class="money-page">
    <div class="page-shell">
      <header id="overview" class="page-heading">
        <div class="page-heading__text">
          <p class="eyebrow">{{ t('overview.eyebrow') }}</p>
          <h1 class="page-title">
            <span
              class="page-title__logo"
              aria-hidden="true"
              v-html="APP_LOGO_SVG"
            />
            <span class="page-title__text">{{ t('overview.title') }}</span>
          </h1>
          <p class="page-subtitle">
            {{ t('overview.subtitle') }}
          </p>
        </div>

        <section
          class="month-switcher"
          :aria-label="t('overview.monthSelectionAria')"
        >
          <div class="month-switcher__control">
            <q-btn
              flat
              round
              dense
              icon="chevron_left"
              class="month-switcher__arrow"
              :aria-label="t('overview.previousMonthAria')"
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
                      <span class="month-menu__badge">
                        {{ t('overview.currentMonthBadge') }}
                      </span>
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
              :aria-label="t('overview.nextMonthAria')"
              @click="shiftSelectedMonth(1)"
            />
          </div>

          <q-btn
            v-if="selectedMonth !== currentMonth"
            flat
            no-caps
            dense
            icon="today"
            :label="t('overview.thisMonth')"
            class="month-switcher__reset"
            @click="selectMonth(currentMonth)"
          />
        </section>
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
          color="white"
          text-color="primary"
          icon="receipt_long"
          :label="t('overview.newTransaction')"
          label-position="left"
          @click="handleNewTransaction"
        />

        <q-fab-action
          color="white"
          text-color="primary"
          icon="category"
          :label="t('overview.categories')"
          label-position="left"
          @click="handleManageCategories"
        />

        <q-fab-action
          color="white"
          text-color="primary"
          icon="file_download"
          :label="t('overview.exportData')"
          label-position="left"
          @click="handleExportData"
        />
      </q-fab>
    </q-page-sticky>

    <TransactionDialog @created="selectMonth" @updated="selectMonth" />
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
import SpendingBreakdownPanel from '@/components/SpendingBreakdownPanel.vue'
import TransactionDialog from '@/components/TransactionDialog.vue'
import ViewSwitcher from '@/components/ViewSwitcher.vue'
import { useActiveView } from '@/composables/useActiveView'
import { useCategoryDialog } from '@/composables/useCategoryDialog'
import { useExportDialog } from '@/composables/useExportDialog'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useTransactionDialog } from '@/composables/useTransactionDialog'
import type { Account, Transaction, TransactionType } from '@/types/transaction'
import { currentMonthKey, shiftMonthKey } from '@/utils/date'
import { formatCurrency, formatMonthLabel } from '@/utils/format'
import { APP_LOGO_SVG } from '@/constants/logo'

const { t } = useI18n()

const {
  currentAccount,
  currentAccountId,
  transactionMonths,
  availableMonths,
  balance,
  getMonthTotals,
  getTransactionsByMonth,
  removeTransaction,
  removeAccount
} = useMoneyManager()

const { openCategoryManager } = useCategoryDialog()

const { openExportDialog } = useExportDialog()

const { activeView } = useActiveView()

const { draft, openTransactionDialog, openEditTransaction } =
  useTransactionDialog()

const currentMonth = currentMonthKey()
const selectedMonth = ref(currentMonth)
const isQuickActionsOpen = ref(false)
const transactionToDelete = ref<Transaction | null>(null)
const accountToDelete = ref<Account | null>(null)

const selectedMonthLabel = computed(() => formatMonthLabel(selectedMonth.value))

const accountLabel = computed(
  () => currentAccount.value?.name ?? t('common.thisAccount')
)

const canExpandMonthMenu = computed(() => transactionMonths.value.length > 1)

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

function shiftSelectedMonth(delta: number) {
  selectedMonth.value = shiftMonthKey(selectedMonth.value, delta)
}

function selectMonth(monthKey: string) {
  selectedMonth.value = monthKey
}

function handleNewTransaction() {
  isQuickActionsOpen.value = false
  openTransactionDialog()
}

function handleOpenTransaction(type: TransactionType) {
  isQuickActionsOpen.value = false
  openTransactionDialog(type)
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

  removeAccount(accountToDelete.value.id)
  accountToDelete.value = null
}
</script>

<style scoped lang="scss" src="../css/pages/index-page.scss"></style>
