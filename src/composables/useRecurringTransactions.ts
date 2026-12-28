import { computed, ref, watch } from 'vue'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type {
  RecurringTransaction,
  RecurringTransactionDraft
} from '@/types/recurring'
import type { TransactionType } from '@/types/transaction'
import { calendarDayToEpoch } from '@/utils/date'
import {
  getDueOccurrences,
  isRecurringFrequency,
  normalizeMonthDays,
  normalizeTime,
  normalizeWeekdays
} from '@/utils/recurring'

const RECURRING_STORAGE_KEY = 'mm.recurring.v1'
const SCHEDULER_INTERVAL_MS = 30_000

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100
}

function isTransactionType(value: unknown): value is TransactionType {
  return value === 'income' || value === 'expense'
}

function canUseStorage() {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  )
}

function loadStoredRecurring(): unknown {
  if (!canUseStorage()) return null

  try {
    const raw = window.localStorage.getItem(RECURRING_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function saveStoredRecurring(list: RecurringTransaction[]) {
  if (!canUseStorage()) return

  try {
    window.localStorage.setItem(RECURRING_STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Ignore storage write errors (quota/private mode).
  }
}

function parseStoredRecurring(value: unknown): RecurringTransaction[] {
  if (!Array.isArray(value)) return []

  const parsed: RecurringTransaction[] = []
  const seenIds = new Set<number>()

  for (const item of value) {
    if (!item || typeof item !== 'object') continue

    const record = item as Record<string, unknown>
    const id = Number(record.id)
    const accountId = Number(record.accountId)
    const title = typeof record.title === 'string' ? record.title.trim() : ''
    const amount = roundCurrency(Number(record.amount))
    const type = record.type
    const categoryId = Number(record.categoryId)
    const frequency = record.frequency
    const time = normalizeTime(record.time)
    const weekdays = normalizeWeekdays(record.weekdays)
    const monthDays = normalizeMonthDays(record.monthDays)
    const active = record.active !== false
    const startAt = Number(record.startAt)
    const lastTriggeredAt =
      record.lastTriggeredAt === null || record.lastTriggeredAt === undefined
        ? null
        : Number(record.lastTriggeredAt)

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      seenIds.has(id) ||
      !Number.isInteger(accountId) ||
      accountId <= 0 ||
      !title ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !isTransactionType(type) ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0 ||
      !isRecurringFrequency(frequency) ||
      !Number.isFinite(startAt) ||
      startAt <= 0
    ) {
      continue
    }

    if (frequency === 'weekly' && weekdays.length === 0) continue
    if (frequency === 'monthly' && monthDays.length === 0) continue

    seenIds.add(id)
    parsed.push({
      id,
      accountId,
      title,
      amount,
      type,
      categoryId,
      frequency,
      time,
      weekdays,
      monthDays,
      active,
      startAt,
      lastTriggeredAt:
        lastTriggeredAt !== null && Number.isFinite(lastTriggeredAt)
          ? lastTriggeredAt
          : null
    })
  }

  return parsed
}

function nextId(items: Array<{ id: number }>) {
  return items.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1
}

const recurringTransactions = ref<RecurringTransaction[]>(
  parseStoredRecurring(loadStoredRecurring())
)

let nextRecurringId = nextId(recurringTransactions.value)
let schedulerStarted = false
let schedulerTimer: number | null = null
const lastAutoCreatedCount = ref(0)

saveStoredRecurring(recurringTransactions.value)

watch(
  recurringTransactions,
  value => {
    saveStoredRecurring(value)
  },
  { deep: true }
)

export function useRecurringTransactions() {
  const {
    accounts,
    getCategoryById,
    getCategoriesByType,
    addTransactionToAccount
  } = useMoneyManager()

  const activeRecurringCount = computed(() => {
    return recurringTransactions.value.filter(item => item.active).length
  })

  function isDraftValid(draft: RecurringTransactionDraft) {
    const title = draft.title.trim()
    const amount = roundCurrency(draft.amount)

    if (
      !title ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !isTransactionType(draft.type) ||
      !Number.isInteger(draft.categoryId) ||
      !isRecurringFrequency(draft.frequency) ||
      !accounts.value.some(account => account.id === draft.accountId)
    ) {
      return false
    }

    const category = getCategoryById(draft.categoryId)
    if (!category || category.type !== draft.type) return false

    if (draft.frequency === 'weekly' && draft.weekdays.length === 0) {
      return false
    }
    if (draft.frequency === 'monthly' && draft.monthDays.length === 0) {
      return false
    }

    return true
  }

  function addRecurring(draft: RecurringTransactionDraft) {
    if (!isDraftValid(draft)) return null

    const now = Date.now()
    const rule: RecurringTransaction = {
      id: nextRecurringId++,
      accountId: draft.accountId,
      title: draft.title.trim(),
      amount: roundCurrency(draft.amount),
      type: draft.type,
      categoryId: draft.categoryId,
      frequency: draft.frequency,
      time: normalizeTime(draft.time),
      weekdays:
        draft.frequency === 'weekly' ? normalizeWeekdays(draft.weekdays) : [],
      monthDays:
        draft.frequency === 'monthly'
          ? normalizeMonthDays(draft.monthDays)
          : [],
      active: draft.active,
      startAt: now,
      lastTriggeredAt: null
    }

    recurringTransactions.value.unshift(rule)
    return rule
  }

  function updateRecurring(id: number, draft: RecurringTransactionDraft) {
    const rule = recurringTransactions.value.find(item => item.id === id)
    if (!rule || !isDraftValid(draft)) return false

    const nextTime = normalizeTime(draft.time)
    const nextWeekdays =
      draft.frequency === 'weekly' ? normalizeWeekdays(draft.weekdays) : []
    const nextMonthDays =
      draft.frequency === 'monthly' ? normalizeMonthDays(draft.monthDays) : []

    const scheduleChanged =
      rule.frequency !== draft.frequency ||
      rule.time !== nextTime ||
      JSON.stringify(rule.weekdays) !== JSON.stringify(nextWeekdays) ||
      JSON.stringify(rule.monthDays) !== JSON.stringify(nextMonthDays)

    rule.accountId = draft.accountId
    rule.title = draft.title.trim()
    rule.amount = roundCurrency(draft.amount)
    rule.type = draft.type
    rule.categoryId = draft.categoryId
    rule.frequency = draft.frequency
    rule.time = nextTime
    rule.weekdays = nextWeekdays
    rule.monthDays = nextMonthDays
    rule.active = draft.active

    if (scheduleChanged) {
      rule.startAt = Date.now()
      rule.lastTriggeredAt = null
    }

    return true
  }

  function toggleRecurring(id: number) {
    const rule = recurringTransactions.value.find(item => item.id === id)
    if (!rule) return false

    rule.active = !rule.active
    if (rule.active) {
      // Avoid firing missed occurrences accumulated while paused.
      rule.startAt = Date.now()
      rule.lastTriggeredAt = null
    }

    return true
  }

  function removeRecurring(id: number) {
    recurringTransactions.value = recurringTransactions.value.filter(
      item => item.id !== id
    )
  }

  function removeRecurringByAccount(accountId: number) {
    recurringTransactions.value = recurringTransactions.value.filter(
      item => item.accountId !== accountId
    )
  }

  function reassignRecurringCategory(
    oldCategoryId: number,
    newCategoryId: number
  ) {
    for (const rule of recurringTransactions.value) {
      if (rule.categoryId === oldCategoryId) {
        rule.categoryId = newCategoryId
      }
    }
  }

  function replaceAllRecurring(raw: unknown) {
    const nextList = parseStoredRecurring(raw)
    recurringTransactions.value = nextList
    nextRecurringId = nextId(nextList)
    saveStoredRecurring(nextList)
  }

  /**
   * Executes every active rule whose scheduled occurrences have passed.
   * Returns the number of transactions created during this pass.
   */
  function runDueRecurringTransactions(nowMs = Date.now()) {
    let createdCount = 0

    for (const rule of recurringTransactions.value) {
      if (!rule.active) continue
      if (!accounts.value.some(account => account.id === rule.accountId)) {
        continue
      }

      let categoryId = rule.categoryId
      const category = getCategoryById(categoryId)
      if (!category || category.type !== rule.type) {
        const fallback = getCategoriesByType(rule.type)[0]
        if (!fallback) continue
        categoryId = fallback.id
        rule.categoryId = fallback.id
      }

      const baseline = rule.lastTriggeredAt ?? rule.startAt
      const dueDates = getDueOccurrences(rule, baseline, nowMs)
      if (dueDates.length === 0) continue

      let latestTriggered = baseline

      for (const occurrence of dueDates) {
        const dayEpoch = calendarDayToEpoch(
          occurrence.getFullYear(),
          occurrence.getMonth(),
          occurrence.getDate()
        )

        const added = addTransactionToAccount(rule.accountId, {
          title: rule.title,
          amount: rule.amount,
          type: rule.type,
          categoryId,
          date: dayEpoch
        })

        if (added) {
          createdCount += 1
          latestTriggered = occurrence.getTime()
        }
      }

      if (latestTriggered > baseline) {
        rule.lastTriggeredAt = latestTriggered
      }
    }

    if (createdCount > 0) {
      lastAutoCreatedCount.value = createdCount
    }

    return createdCount
  }

  function startRecurringScheduler() {
    if (schedulerStarted) return
    schedulerStarted = true

    runDueRecurringTransactions()

    if (typeof window === 'undefined') return

    schedulerTimer = window.setInterval(() => {
      runDueRecurringTransactions()
    }, SCHEDULER_INTERVAL_MS)

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        runDueRecurringTransactions()
      }
    }

    document.addEventListener('visibilitychange', handleResume)
    window.addEventListener('focus', () => {
      runDueRecurringTransactions()
    })

    void schedulerTimer
  }

  function clearLastAutoCreatedNotice() {
    lastAutoCreatedCount.value = 0
  }

  return {
    recurringTransactions,
    activeRecurringCount,
    lastAutoCreatedCount,
    clearLastAutoCreatedNotice,
    addRecurring,
    updateRecurring,
    toggleRecurring,
    removeRecurring,
    removeRecurringByAccount,
    reassignRecurringCategory,
    replaceAllRecurring,
    runDueRecurringTransactions,
    startRecurringScheduler
  }
}
