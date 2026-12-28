import { computed, reactive, ref } from 'vue'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
import type {
  RecurringFrequency,
  RecurringTransaction
} from '@/types/recurring'
import type { TransactionType } from '@/types/transaction'
import {
  normalizeMonthDays,
  normalizeTime,
  normalizeWeekdays
} from '@/utils/recurring'

const isRecurringManagerOpen = ref(false)
const isRecurringDialogOpen = ref(false)
const editingRecurringId = ref<number | null>(null)

const draft = reactive({
  accountId: 1,
  type: 'expense' as TransactionType,
  title: '',
  amount: '',
  categoryId: null as number | null,
  frequency: 'monthly' as RecurringFrequency,
  time: '09:00',
  weekdays: [1] as number[],
  monthDays: [5] as number[],
  active: true
})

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

export function useRecurringDialog() {
  const { currentAccountId, getCategoriesByType, getCategoryById } =
    useMoneyManager()
  const { addRecurring, updateRecurring } = useRecurringTransactions()

  const isEditing = computed(() => editingRecurringId.value !== null)

  const parsedAmount = computed(() => {
    return Number.parseFloat(String(draft.amount).replace(/,/g, ''))
  })

  const categoryOptions = computed(() => {
    return getCategoriesByType(draft.type)
  })

  const selectedCategory = computed(() => {
    return draft.categoryId === null
      ? undefined
      : getCategoryById(draft.categoryId)
  })

  const isDraftValid = computed(() => {
    if (
      draft.title.trim().length === 0 ||
      !Number.isFinite(parsedAmount.value) ||
      parsedAmount.value <= 0 ||
      draft.categoryId === null
    ) {
      return false
    }

    if (draft.frequency === 'weekly' && draft.weekdays.length === 0) {
      return false
    }
    if (draft.frequency === 'monthly' && draft.monthDays.length === 0) {
      return false
    }

    return true
  })

  function syncCategoryForType() {
    const options = getCategoriesByType(draft.type)
    if (!options.some(category => category.id === draft.categoryId)) {
      draft.categoryId = options[0]?.id ?? null
    }
  }

  function resetDraft() {
    draft.accountId = currentAccountId.value
    draft.type = 'expense'
    draft.title = ''
    draft.amount = ''
    draft.frequency = 'monthly'
    draft.time = '09:00'
    draft.weekdays = [1]
    draft.monthDays = [5]
    draft.active = true
    syncCategoryForType()
  }

  function openRecurringManager() {
    isRecurringManagerOpen.value = true
  }

  function closeRecurringManager() {
    isRecurringManagerOpen.value = false
  }

  function openCreateRecurring() {
    editingRecurringId.value = null
    resetDraft()
    isRecurringDialogOpen.value = true
  }

  function openEditRecurring(rule: RecurringTransaction) {
    editingRecurringId.value = rule.id
    draft.accountId = rule.accountId
    draft.type = rule.type
    draft.title = rule.title
    draft.amount = formatAmountInput(String(rule.amount))
    draft.categoryId = rule.categoryId
    draft.frequency = rule.frequency
    draft.time = normalizeTime(rule.time)
    draft.weekdays = normalizeWeekdays(rule.weekdays)
    draft.monthDays = normalizeMonthDays(rule.monthDays)
    draft.active = rule.active
    syncCategoryForType()
    isRecurringDialogOpen.value = true
  }

  function closeRecurringDialog() {
    isRecurringDialogOpen.value = false
  }

  function setAmount(raw: string | number | null) {
    draft.amount = formatAmountInput(raw === null ? '' : String(raw))
  }

  function toggleWeekday(day: number) {
    const exists = draft.weekdays.includes(day)
    if (exists) {
      draft.weekdays = draft.weekdays.filter(item => item !== day)
    } else {
      draft.weekdays = normalizeWeekdays([...draft.weekdays, day])
    }
  }

  function toggleMonthDay(day: number) {
    const exists = draft.monthDays.includes(day)
    if (exists) {
      draft.monthDays = draft.monthDays.filter(item => item !== day)
    } else {
      draft.monthDays = normalizeMonthDays([...draft.monthDays, day])
    }
  }

  function submitRecurring() {
    if (!isDraftValid.value || draft.categoryId === null) return false

    const payload = {
      accountId: draft.accountId,
      type: draft.type,
      title: draft.title,
      amount: parsedAmount.value,
      categoryId: draft.categoryId,
      frequency: draft.frequency,
      time: normalizeTime(draft.time),
      weekdays: draft.weekdays,
      monthDays: draft.monthDays,
      active: draft.active
    }

    const saved =
      editingRecurringId.value !== null
        ? updateRecurring(editingRecurringId.value, payload)
        : addRecurring(payload) !== null

    if (!saved) return false

    editingRecurringId.value = null
    isRecurringDialogOpen.value = false
    return true
  }

  return {
    isRecurringManagerOpen,
    isRecurringDialogOpen,
    isEditing,
    draft,
    isDraftValid,
    categoryOptions,
    selectedCategory,
    syncCategoryForType,
    setAmount,
    toggleWeekday,
    toggleMonthDay,
    openRecurringManager,
    closeRecurringManager,
    openCreateRecurring,
    openEditRecurring,
    closeRecurringDialog,
    submitRecurring
  }
}
