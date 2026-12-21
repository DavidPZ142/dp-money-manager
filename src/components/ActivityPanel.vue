<template>
  <section class="panel panel--list">
    <div class="panel__head">
      <div>
        <p class="eyebrow">Activity</p>
        <h2 class="panel__title">Transactions</h2>
        <p class="panel__subtitle">
          {{ monthLabel }} ·
          {{ transactions.length }}
          {{ transactions.length === 1 ? 'transaction' : 'transactions' }}
        </p>
      </div>
      <span class="count-badge">{{ transactions.length }}</span>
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

    <div v-if="isActivityOpen" id="activity-content" class="activity-content">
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
            :class="transaction.type === 'income' ? 'is-income' : 'is-expense'"
            aria-hidden="true"
            v-html="
              getCategoryIcon(getCategoryIconId(transaction.categoryId)).svg
            "
          />

          <div class="tx-item__body">
            <p class="tx-item__title">{{ transaction.title }}</p>
            <p class="tx-item__meta">
              {{ getCategoryName(transaction.categoryId) }} ·
              {{ formatDate(transaction.date) }} ·
              {{ transaction.type === 'income' ? 'Income' : 'Expense' }}
            </p>
          </div>

          <span
            class="tx-item__amount"
            :class="transaction.type === 'income' ? 'is-income' : 'is-expense'"
          >
            {{ formatSignedCurrency(transaction.amount, transaction.type) }}
          </span>

          <div class="tx-item__actions">
            <q-btn
              flat
              round
              dense
              icon="edit"
              class="tx-item__edit"
              aria-label="Edit transaction"
              @click="emit('edit', transaction)"
            />

            <q-btn
              flat
              round
              dense
              icon="delete_outline"
              class="tx-item__delete"
              aria-label="Delete transaction"
              @click="emit('delete', transaction)"
            />
          </div>
        </li>
      </TransitionGroup>

      <div v-else class="empty-state">
        <q-icon name="receipt_long" size="28px" />
        <p class="empty-state__title">No transactions in {{ monthLabel }}</p>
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
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { Transaction } from '@/types/transaction'
import {
  formatDate,
  formatMonthLabel,
  formatSignedCurrency
} from '@/utils/format'

const PAGE_SIZE = 10

const props = defineProps<{
  monthKey: string
  accountId: number
  transactions: Transaction[]
}>()

const emit = defineEmits<{
  edit: [transaction: Transaction]
  delete: [transaction: Transaction]
}>()

const { getCategoryName, getCategoryIconId } = useMoneyManager()

const isActivityOpen = ref(true)
const visibleCount = ref(PAGE_SIZE)

const monthLabel = computed(() => formatMonthLabel(props.monthKey))

const visibleTransactions = computed(() => {
  return props.transactions.slice(0, visibleCount.value)
})

const remainingCount = computed(() => {
  return Math.max(0, props.transactions.length - visibleCount.value)
})

watch([() => props.monthKey, () => props.accountId], () => {
  visibleCount.value = PAGE_SIZE
})

function toggleActivity() {
  if (!isActivityOpen.value) {
    visibleCount.value = PAGE_SIZE
  }

  isActivityOpen.value = !isActivityOpen.value
}

function loadMore() {
  visibleCount.value += PAGE_SIZE
}
</script>

<style scoped lang="scss" src="../css/components/activity-panel.scss"></style>
