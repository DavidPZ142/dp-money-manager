import { computed, reactive, ref, watch } from 'vue'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { Transaction, TransactionType } from '@/types/transaction'
import {
  epochToISO,
  isoToEpoch,
  monthKeyFromEpoch,
  todayISO
} from '@/utils/date'

const isTransactionDialogOpen = ref(false)
const editingTransactionId = ref<number | null>(null)

const {
  accounts,
  currentAccountId,
  addTransactionToAccount,
  updateTransaction,
  selectAccount,
  getAccountById,
  getCategoriesByType,
  getCategoryById
} = useMoneyManager()

const draft = reactive({
  type: 'income' as TransactionType,
  title: '',
  amount: '',
  categoryId: null as number | null,
  accountId: currentAccountId.value,
  date: todayISO()
})

const isEditing = computed(() => editingTransactionId.value !== null)

function formatAmountInput(raw: string) {
  const sanitized = raw.replace(/[^\d.]/g, '')
  if (!sanitized) return ''

  const dotIndex = sanitized.indexOf('.')
  let integerPart = dotIndex === -1 ? sanitized : sanitized.slice(0, dotIndex)
  const decimalPart =
    dotIndex === -1
      ? null
      : sanitized
          .slice(dotIndex + 1)
          .replace(/\./g, '')
          .slice(0, 2)

  integerPart = integerPart.replace(/^0+(?=\d)/, '')
  if (!integerPart && decimalPart !== null) {
    integerPart = '0'
  }

  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  return decimalPart === null
    ? formattedInteger
    : `${formattedInteger}.${decimalPart}`
}

const parsedAmount = computed(() => {
  return Number.parseFloat(String(draft.amount).replace(/,/g, ''))
})

const isDraftValid = computed(() => {
  return (
    draft.title.trim().length > 0 &&
    Number.isFinite(parsedAmount.value) &&
    parsedAmount.value > 0 &&
    draft.categoryId !== null &&
    accounts.value.some(account => account.id === draft.accountId) &&
    draft.date.length > 0
  )
})

const selectedAccount = computed(() => getAccountById(draft.accountId))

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

function resetDraftFields() {
  draft.title = ''
  draft.amount = ''
  draft.date = todayISO()
  draft.accountId = currentAccountId.value
  syncCategoryForType()
}

watch(currentAccountId, nextAccountId => {
  if (!isTransactionDialogOpen.value) {
    draft.accountId = nextAccountId
  }
})

watch(accounts, list => {
  if (!list.some(account => account.id === draft.accountId)) {
    draft.accountId = currentAccountId.value
  }
})

watch(() => draft.type, syncCategoryForType, { immediate: true })

watch(isTransactionDialogOpen, isOpen => {
  if (!isOpen && editingTransactionId.value !== null) {
    editingTransactionId.value = null
    resetDraftFields()
  }
})

function openTransactionDialog(type?: TransactionType) {
  if (editingTransactionId.value !== null) {
    editingTransactionId.value = null
    resetDraftFields()
  }
  if (type) {
    draft.type = type
  }
  draft.accountId = currentAccountId.value
  syncCategoryForType()
  isTransactionDialogOpen.value = true
}

function openEditTransaction(transaction: Transaction) {
  editingTransactionId.value = transaction.id
  draft.type = transaction.type
  draft.title = transaction.title
  draft.amount = formatAmountInput(String(transaction.amount))
  draft.date = epochToISO(transaction.date)
  draft.categoryId = transaction.categoryId
  draft.accountId = currentAccountId.value
  syncCategoryForType()
  isTransactionDialogOpen.value = true
}

/** Adds or updates the draft transaction and returns its month key, or null when invalid. */
function submitTransaction() {
  const dateEpoch = isoToEpoch(draft.date)
  const categoryId = draft.categoryId
  const targetAccountId = draft.accountId

  if (!isDraftValid.value || dateEpoch === null || categoryId === null) {
    return null
  }

  const payload = {
    title: draft.title,
    amount: parsedAmount.value,
    type: draft.type,
    categoryId,
    date: dateEpoch
  }

  const saved =
    editingTransactionId.value !== null
      ? updateTransaction(editingTransactionId.value, payload, targetAccountId)
      : addTransactionToAccount(targetAccountId, payload)

  if (!saved) return null

  if (targetAccountId !== currentAccountId.value) {
    selectAccount(targetAccountId)
  }

  editingTransactionId.value = null
  resetDraftFields()

  isTransactionDialogOpen.value = false

  return monthKeyFromEpoch(dateEpoch)
}

function setAmount(raw: string | number | null) {
  draft.amount = formatAmountInput(raw === null ? '' : String(raw))
}

export function useTransactionDialog() {
  return {
    isTransactionDialogOpen,
    isEditing,
    draft,
    parsedAmount,
    isDraftValid,
    categoryOptions,
    selectedCategory,
    selectedAccount,
    setAmount,
    openTransactionDialog,
    openEditTransaction,
    submitTransaction
  }
}
