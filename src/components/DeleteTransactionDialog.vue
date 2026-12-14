<template>
  <q-dialog
    :model-value="transaction !== null"
    @update:model-value="handleVisibility"
  >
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
        <div v-if="transaction" class="delete-preview">
          <span
            class="tx-item__icon"
            :class="transaction.type === 'income' ? 'is-income' : 'is-expense'"
            aria-hidden="true"
            v-html="
              getCategoryIcon(getCategoryIconId(transaction.categoryId)).svg
            "
          />
          <div class="delete-preview__body">
            <p class="delete-preview__title">{{ transaction.title }}</p>
            <p class="delete-preview__meta">
              {{ getCategoryName(transaction.categoryId) }} ·
              {{ formatDate(transaction.date) }}
            </p>
          </div>
          <span
            class="tx-item__amount"
            :class="transaction.type === 'income' ? 'is-income' : 'is-expense'"
          >
            {{ formatSignedCurrency(transaction.amount, transaction.type) }}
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
          @click="emit('confirm')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { Transaction } from '@/types/transaction'
import { formatDate, formatSignedCurrency } from '@/utils/format'

defineProps<{
  transaction: Transaction | null
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()

const { getCategoryName, getCategoryIconId } = useMoneyManager()

function handleVisibility(isOpen: boolean) {
  if (!isOpen) emit('close')
}
</script>

<style
  scoped
  lang="scss"
  src="../css/components/delete-transaction-dialog.scss"
></style>
