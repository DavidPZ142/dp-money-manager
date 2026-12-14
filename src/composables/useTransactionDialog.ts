import { computed, reactive, ref, watch } from 'vue'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { TransactionType } from '@/types/transaction'
import { isoToEpoch, monthKeyFromEpoch, todayISO } from '@/utils/date'

const isTransactionDialogOpen = ref(false)

const draft = reactive({
  type: 'income' as TransactionType,
  title: '',
  amount: '',
  categoryId: null as number | null,
  date: todayISO()
})

const { addTransaction, getCategoriesByType, getCategoryById } =
  useMoneyManager()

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

const categoryOptions = computed(() => {
  return getCategoriesByType(draft.type)
})

const selectedCategory = computed(() => {
  return draft.categoryId === null
    ? undefined
    : getCategoryById(draft.categoryId)
})

function syncCategoryForType() {
  const options = getCategoriesByType(draft.type)

  if (!options.some(category => category.id === draft.categoryId)) {
    draft.categoryId = options[0]?.id ?? null
  }
}

watch(() => draft.type, syncCategoryForType, { immediate: true })

function openTransactionDialog() {
  syncCategoryForType()
  isTransactionDialogOpen.value = true
}

/** Adds the draft transaction and returns its month key, or null when invalid. */
function submitTransaction() {
  const dateEpoch = isoToEpoch(draft.date)
  const categoryId = draft.categoryId

  if (!isDraftValid.value || dateEpoch === null || categoryId === null) {
    return null
  }

  const added = addTransaction({
    title: draft.title,
    amount: parsedAmount.value,
    type: draft.type,
    categoryId,
    date: dateEpoch
  })

  if (!added) return null

  draft.title = ''
  draft.amount = ''
  draft.date = todayISO()
  syncCategoryForType()

  isTransactionDialogOpen.value = false

  return monthKeyFromEpoch(dateEpoch)
}

export function useTransactionDialog() {
  return {
    isTransactionDialogOpen,
    draft,
    parsedAmount,
    isDraftValid,
    categoryOptions,
    selectedCategory,
    openTransactionDialog,
    submitTransaction
  }
}
