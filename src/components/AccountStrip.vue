<template>
  <section class="panel account-strip" :aria-label="t('accounts.stripAria')">
    <div class="panel__head account-strip__head">
      <div class="account-strip__heading">
        <p class="eyebrow">{{ t('common.accounts') }}</p>
        <p v-if="hasMultipleAccounts" class="account-strip__total">
          {{ t('accounts.totalLabel') }} ·
          <strong
            class="account-strip__total-amount"
            :class="{ 'is-negative': totalAllAccountsBalance < 0 }"
          >
            {{ formatCurrency(totalAllAccountsBalance) }}
          </strong>
        </p>
      </div>

      <button
        type="button"
        class="account-strip__manage"
        @click="openAccountManager"
      >
        <q-icon name="tune" size="15px" aria-hidden="true" />
        <span>{{ t('accounts.manage') }}</span>
      </button>
    </div>

    <div class="account-strip__scroller" role="tablist">
      <button
        v-for="account in accountCards"
        :key="account.id"
        type="button"
        role="tab"
        class="account-strip__card"
        :class="{ 'is-active': account.id === currentAccountId }"
        :aria-selected="account.id === currentAccountId"
        :aria-label="t('accounts.selectAria', { name: account.name })"
        @click="selectAccount(account.id)"
      >
        <span
          class="account-strip__icon"
          aria-hidden="true"
          v-html="getCategoryIcon(account.icon).svg"
        />
        <span class="account-strip__info">
          <span class="account-strip__name">{{ account.name }}</span>
          <span
            class="account-strip__balance"
            :class="{ 'is-negative': account.balance < 0 }"
          >
            {{ formatCurrency(account.balance) }}
          </span>
        </span>
      </button>

      <button
        type="button"
        class="account-strip__add"
        @click="openCreateAccount"
      >
        <span class="account-strip__add-icon" aria-hidden="true">
          <q-icon name="add" size="18px" />
        </span>
        <span class="account-strip__add-label">{{
          t('accounts.newAccount')
        }}</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useAccountDialog } from '@/composables/useAccountDialog'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { formatCurrency } from '@/utils/format'

const { t } = useI18n()

const {
  accounts,
  currentAccountId,
  totalAllAccountsBalance,
  getAccountBalance,
  selectAccount
} = useMoneyManager()
const { openCreateAccount, openAccountManager } = useAccountDialog()

const hasMultipleAccounts = computed(() => accounts.value.length > 1)

const accountCards = computed(() =>
  accounts.value.map(account => ({
    ...account,
    balance: getAccountBalance(account.id)
  }))
)
</script>

<style scoped lang="scss" src="../css/components/account-strip.scss"></style>
