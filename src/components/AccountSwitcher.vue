<template>
  <div class="account-switcher">
    <q-btn
      flat
      no-caps
      class="account-chip"
      aria-haspopup="menu"
      :aria-label="t('accounts.switchAria', { account: accountLabel })"
    >
      <span
        class="account-chip__icon"
        aria-hidden="true"
        v-html="currentIconSvg"
      />
      <span class="account-chip__name">{{ accountLabel }}</span>
      <q-icon name="expand_more" size="16px" class="account-chip__chevron" />

      <q-menu
        v-model="isMenuOpen"
        anchor="bottom right"
        self="top right"
        class="account-menu"
      >
        <div class="account-menu__head">
          <p class="eyebrow">{{ t('common.accounts') }}</p>
          <span class="account-menu__count">{{ accountRows.length }}</span>
        </div>

        <q-list class="account-menu__list">
          <q-item
            v-for="account in accountRows"
            :key="account.id"
            clickable
            :active="account.id === currentAccountId"
            active-class="account-menu__item--active"
            class="account-menu__item"
            @click="handleSelect(account.id)"
          >
            <q-item-section avatar class="account-menu__avatar">
              <span
                class="category-icon"
                aria-hidden="true"
                v-html="getCategoryIcon(account.icon).svg"
              />
            </q-item-section>

            <q-item-section>
              <q-item-label class="account-menu__name">
                {{ account.name }}
              </q-item-label>
              <q-item-label
                caption
                class="account-menu__balance"
                :class="{ 'is-negative': account.balance < 0 }"
              >
                {{ formatCurrency(account.balance) }}
              </q-item-label>
            </q-item-section>

            <q-item-section side class="account-menu__actions">
              <q-btn
                flat
                round
                dense
                icon="edit"
                size="sm"
                class="account-menu__action"
                :aria-label="t('accounts.editAria', { name: account.name })"
                @click.stop="handleEdit(account.id)"
              />
              <q-btn
                v-if="account.id !== DEFAULT_ACCOUNT_ID"
                flat
                round
                dense
                icon="delete_outline"
                size="sm"
                class="account-menu__action account-menu__action--delete"
                :aria-label="t('accounts.deleteAria', { name: account.name })"
                @click.stop="handleDelete(account)"
              />
            </q-item-section>
          </q-item>
        </q-list>

        <div class="account-menu__footer">
          <q-btn
            flat
            no-caps
            icon="add"
            :label="t('accounts.newAccount')"
            class="account-menu__create"
            @click="handleCreate"
          />
          <q-btn
            flat
            no-caps
            icon="tune"
            :label="t('accounts.manageAccounts')"
            class="account-menu__manage"
            @click="handleManage"
          />
        </div>
      </q-menu>
    </q-btn>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DEFAULT_ACCOUNT_ID } from '@/constants/accounts'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useAccountDialog } from '@/composables/useAccountDialog'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { Account } from '@/types/transaction'
import { formatCurrency } from '@/utils/format'

const emit = defineEmits<{
  delete: [account: Account]
}>()

const { t } = useI18n()

const {
  accounts,
  currentAccountId,
  currentAccount,
  getAccountBalance,
  selectAccount
} = useMoneyManager()
const { openCreateAccount, openEditAccount, openAccountManager } =
  useAccountDialog()

const isMenuOpen = ref(false)

const accountLabel = computed(
  () => currentAccount.value?.name ?? t('common.account')
)
const currentIconSvg = computed(
  () => getCategoryIcon(currentAccount.value?.icon).svg
)

const accountRows = computed(() =>
  accounts.value.map(account => ({
    ...account,
    balance: getAccountBalance(account.id)
  }))
)

function handleSelect(id: number) {
  isMenuOpen.value = false
  selectAccount(id)
}

function handleCreate() {
  isMenuOpen.value = false
  openCreateAccount()
}

function handleManage() {
  isMenuOpen.value = false
  openAccountManager()
}

function handleEdit(id: number) {
  isMenuOpen.value = false
  openEditAccount(id)
}

function handleDelete(account: Account) {
  isMenuOpen.value = false
  emit('delete', account)
}
</script>

<style scoped lang="scss" src="../css/components/account-switcher.scss"></style>
