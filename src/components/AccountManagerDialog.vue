<template>
  <q-dialog v-model="isAccountManagerOpen">
    <q-card class="account-manager">
      <q-card-section class="account-manager__head">
        <div>
          <p class="eyebrow">{{ t('accounts.managerEyebrow') }}</p>
          <h3 class="account-manager__title">
            {{ t('accounts.managerTitle') }}
          </h3>
          <p class="account-manager__subtitle">
            {{ t('accounts.managerSubtitle') }}
          </p>
        </div>
        <q-btn
          flat
          round
          dense
          icon="close"
          v-close-popup
          :aria-label="t('common.close')"
        />
      </q-card-section>

      <q-card-section class="account-manager__summary-wrap">
        <div class="account-manager__summary">
          <div class="account-manager__summary-main">
            <p class="account-manager__summary-label">
              {{ t('accounts.combinedBalance') }}
            </p>
            <p
              class="account-manager__summary-amount"
              :class="{ 'is-negative': totalAllAccountsBalance < 0 }"
            >
              {{ formatCurrency(totalAllAccountsBalance) }}
            </p>
            <p class="account-manager__summary-count">
              {{ formatAccountCount(accounts.length) }}
            </p>
          </div>

          <q-btn
            v-if="accounts.length > 1"
            flat
            no-caps
            dense
            icon="swap_horiz"
            :label="t('overview.transfer')"
            class="account-manager__transfer-btn"
            @click="handleTransfer"
          />
        </div>
      </q-card-section>

      <q-card-section class="account-manager__body">
        <ul class="account-manager__list">
          <li
            v-for="account in accountRows"
            :key="account.id"
            class="account-manager__item"
            :class="{ 'is-active': account.id === currentAccountId }"
          >
            <button
              type="button"
              class="account-manager__select"
              :aria-label="t('accounts.selectAria', { name: account.name })"
              @click="handleSelect(account.id)"
            >
              <span
                class="category-icon"
                aria-hidden="true"
                v-html="getCategoryIcon(account.icon).svg"
              />

              <span class="account-manager__meta">
                <span class="account-manager__name-row">
                  <span class="account-manager__name">{{ account.name }}</span>
                  <span
                    v-if="account.id === currentAccountId"
                    class="account-manager__badge"
                  >
                    {{ t('accounts.activeBadge') }}
                  </span>
                </span>
                <span class="account-manager__details">
                  <span
                    class="account-manager__balance"
                    :class="{ 'is-negative': account.balance < 0 }"
                  >
                    {{ formatCurrency(account.balance) }}
                  </span>
                  <span class="account-manager__sep" aria-hidden="true">·</span>
                  <span class="account-manager__tx">
                    {{ formatTxCount(account.txCount) }}
                  </span>
                </span>
              </span>
            </button>

            <div class="account-manager__row-actions">
              <q-btn
                flat
                round
                dense
                icon="edit"
                size="sm"
                class="account-manager__action"
                :aria-label="t('accounts.editAria', { name: account.name })"
                @click="openEditAccount(account.id)"
              />
              <q-btn
                v-if="account.id !== DEFAULT_ACCOUNT_ID"
                flat
                round
                dense
                icon="delete_outline"
                size="sm"
                class="account-manager__action account-manager__action--delete"
                :aria-label="t('accounts.deleteAria', { name: account.name })"
                @click="handleDelete(account)"
              />
            </div>
          </li>
        </ul>
      </q-card-section>

      <q-card-actions align="between" class="account-manager__actions">
        <q-btn flat no-caps :label="t('common.close')" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="primary"
          icon="add"
          :label="t('accounts.newAccount')"
          @click="openCreateAccount"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DEFAULT_ACCOUNT_ID } from '@/constants/accounts'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useAccountDialog } from '@/composables/useAccountDialog'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useTransferDialog } from '@/composables/useTransferDialog'
import type { Account } from '@/types/transaction'
import { formatCurrency } from '@/utils/format'

const emit = defineEmits<{
  delete: [account: Account]
}>()

const { t } = useI18n()

const {
  accounts,
  currentAccountId,
  totalAllAccountsBalance,
  getAccountBalance,
  getAccountTransactions,
  selectAccount
} = useMoneyManager()
const {
  isAccountManagerOpen,
  openCreateAccount,
  openEditAccount,
  closeAccountManager
} = useAccountDialog()
const { openTransferDialog } = useTransferDialog()

const accountRows = computed(() =>
  accounts.value.map(account => ({
    ...account,
    balance: getAccountBalance(account.id),
    txCount: getAccountTransactions(account.id).length
  }))
)

function formatAccountCount(count: number) {
  const unit =
    count === 1 ? t('common.accountSingular') : t('common.accountPlural')
  return `${count} ${unit}`
}

function formatTxCount(count: number) {
  if (count === 0) return t('accounts.noTransactions')
  const unit =
    count === 1
      ? t('common.transactionSingular')
      : t('common.transactionPlural')
  return t('accounts.txCount', { count, unit })
}

function handleSelect(id: number) {
  selectAccount(id)
  closeAccountManager()
}

function handleTransfer() {
  closeAccountManager()
  openTransferDialog()
}

function handleDelete(account: Account) {
  emit('delete', account)
}
</script>

<style
  scoped
  lang="scss"
  src="../css/components/account-manager-dialog.scss"
></style>
