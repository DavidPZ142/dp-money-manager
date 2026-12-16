<template>
  <q-dialog
    :model-value="account !== null"
    @update:model-value="handleVisibility"
  >
    <q-card class="delete-account-dialog">
      <q-card-section class="delete-account-dialog__head">
        <div class="delete-account-dialog__heading">
          <span class="delete-account-dialog__icon">
            <q-icon name="delete_outline" size="20px" />
          </span>
          <div>
            <p class="eyebrow">Confirm deletion</p>
            <h3 class="delete-account-dialog__title">Delete this account?</h3>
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

      <q-card-section class="delete-account-dialog__body">
        <div v-if="account" class="delete-account-preview">
          <span
            class="category-icon"
            aria-hidden="true"
            v-html="getCategoryIcon(account.icon).svg"
          />
          <div class="delete-account-preview__body">
            <p class="delete-account-preview__name">{{ account.name }}</p>
            <p class="delete-account-preview__meta">
              {{ transactionLabel }} · {{ formatCurrency(accountBalance) }}
            </p>
          </div>
        </div>

        <p class="delete-account-dialog__warning">{{ warning }}</p>
      </q-card-section>

      <q-card-actions align="right" class="delete-account-dialog__actions">
        <q-btn flat no-caps label="Cancel" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="negative"
          icon="delete_outline"
          label="Delete account"
          @click="emit('confirm')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { Account } from '@/types/transaction'
import { formatCurrency } from '@/utils/format'

const props = defineProps<{
  account: Account | null
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()

const { getAccountBalance, getAccountTransactionCount } = useMoneyManager()

const transactionCount = computed(() => {
  return props.account ? getAccountTransactionCount(props.account.id) : 0
})

const accountBalance = computed(() => {
  return props.account ? getAccountBalance(props.account.id) : 0
})

const transactionLabel = computed(() => {
  const count = transactionCount.value
  return `${count} ${count === 1 ? 'transaction' : 'transactions'}`
})

const warning = computed(() => {
  const count = transactionCount.value

  if (count === 0) {
    return 'This account has no transactions. Deleting it cannot be undone.'
  }

  return `All ${count} ${
    count === 1 ? 'transaction' : 'transactions'
  } in this account will be permanently deleted. This action cannot be undone.`
})

function handleVisibility(isOpen: boolean) {
  if (!isOpen) emit('close')
}
</script>

<style
  scoped
  lang="scss"
  src="../css/components/delete-account-dialog.scss"
></style>
