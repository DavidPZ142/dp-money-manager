import { computed, ref, watch } from 'vue'
import {
  DEFAULT_CATEGORY_ICON,
  getCategoryIcon
} from '@/constants/categoryIcons'
import type {
  Category,
  MonthTotals,
  Transaction,
  TransactionDraft,
  TransactionType
} from '@/types/transaction'
import {
  currentMonthKey,
  epochInCurrentMonth,
  isValidCalendarEpoch,
  monthKeyFromEpoch,
  normalizeEpochDay,
  todayEpoch
} from '@/utils/date'

const CATEGORIES_STORAGE_KEY = 'mm.categories.v2'
const TRANSACTIONS_STORAGE_KEY = 'mm.transactions.v2'
const LEGACY_STORAGE_KEYS = ['mm.categories.v1', 'mm.transactions.v1']

const EMPTY_TRANSACTIONS: Transaction[] = []
const EMPTY_MONTH_TOTALS: MonthTotals = { income: 0, expense: 0 }

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100
}

function isTransactionType(value: unknown): value is TransactionType {
  return value === 'income' || value === 'expense'
}

function normalizeCategoryName(value: unknown) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
}

function normalizeIconId(value: unknown, fallback = 'other') {
  if (typeof value !== 'string') return fallback
  return getCategoryIcon(value).id
}

function resolveDefaultIcon(name: string, type: TransactionType) {
  const mapped = DEFAULT_CATEGORY_ICON[name]
  if (mapped) return normalizeIconId(mapped)
  return type === 'income' ? 'salary' : 'other'
}

function compareTransactionsDesc(a: Transaction, b: Transaction) {
  if (a.date !== b.date) return b.date - a.date
  return b.id - a.id
}

function sortTransactionsDesc(list: Transaction[]) {
  list.sort(compareTransactionsDesc)
}

function createDefaultCategories(): Category[] {
  return [
    { id: 1, name: 'Salary', type: 'income', icon: 'salary' },
    { id: 2, name: 'Freelance', type: 'income', icon: 'briefcase' },
    { id: 3, name: 'Gifts', type: 'income', icon: 'gift' },
    { id: 4, name: 'Other', type: 'income', icon: 'other' },
    { id: 5, name: 'Food', type: 'expense', icon: 'food' },
    { id: 6, name: 'Transport', type: 'expense', icon: 'transport' },
    { id: 7, name: 'Home', type: 'expense', icon: 'home' },
    { id: 8, name: 'Entertainment', type: 'expense', icon: 'entertainment' },
    { id: 9, name: 'Health', type: 'expense', icon: 'health' },
    { id: 10, name: 'Other', type: 'expense', icon: 'other' }
  ]
}

function createDefaultTransactions(): Transaction[] {
  const transactions: Transaction[] = [
    {
      id: 1,
      title: 'Salary',
      amount: 2450,
      type: 'income',
      categoryId: 1,
      date: epochInCurrentMonth(9)
    },
    {
      id: 2,
      title: 'Groceries',
      amount: 128.4,
      type: 'expense',
      categoryId: 5,
      date: epochInCurrentMonth(4)
    },
    {
      id: 3,
      title: 'Freelance project',
      amount: 480,
      type: 'income',
      categoryId: 2,
      date: epochInCurrentMonth(2)
    },
    {
      id: 4,
      title: 'Transport',
      amount: 36.5,
      type: 'expense',
      categoryId: 6,
      date: epochInCurrentMonth(1)
    },
    {
      id: 5,
      title: 'Coffee',
      amount: 12.75,
      type: 'expense',
      categoryId: 5,
      date: epochInCurrentMonth(0)
    }
  ]

  sortTransactionsDesc(transactions)

  return transactions
}

function nextId(items: Array<{ id: number }>) {
  return items.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1
}

function canUseStorage() {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  )
}

function loadStored<T>(key: string): T | null {
  if (!canUseStorage()) return null

  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function saveStored(key: string, value: unknown) {
  if (!canUseStorage()) return

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage write errors (quota/private mode). The app stays usable in memory.
  }
}

function removeLegacyStorage() {
  if (!canUseStorage()) return

  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(key)
    }
  } catch {
    // Ignore storage errors. Legacy keys are optional cleanup only.
  }
}

function parseStoredCategories(value: unknown): Category[] | null {
  if (!Array.isArray(value)) return null

  const categories: Category[] = []
  const seen = new Set<string>()

  for (const item of value) {
    if (!item || typeof item !== 'object') continue

    const record = item as Record<string, unknown>
    const id = Number(record.id)
    const name = normalizeCategoryName(record.name)
    const type = record.type

    if (!Number.isInteger(id) || id <= 0 || !name || !isTransactionType(type)) {
      continue
    }

    const key = `${type}:${name.toLowerCase()}`
    if (seen.has(key)) continue

    seen.add(key)
    categories.push({
      id,
      name,
      type,
      icon: normalizeIconId(record.icon, resolveDefaultIcon(name, type))
    })
  }

  return categories.length > 0 ? categories : null
}

function parseStoredTransactions(value: unknown): Transaction[] | null {
  if (!Array.isArray(value)) return null

  const transactions: Transaction[] = []
  const seenIds = new Set<number>()

  for (const item of value) {
    if (!item || typeof item !== 'object') continue

    const record = item as Record<string, unknown>
    const id = Number(record.id)
    const title = typeof record.title === 'string' ? record.title.trim() : ''
    const amount = roundCurrency(Number(record.amount))
    const type = record.type
    const categoryId = Number(record.categoryId)
    const date = record.date

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      seenIds.has(id) ||
      !title ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !isTransactionType(type) ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0 ||
      !isValidCalendarEpoch(date)
    ) {
      continue
    }

    seenIds.add(id)
    transactions.push({
      id,
      title,
      amount,
      type,
      categoryId,
      date: normalizeEpochDay(date)
    })
  }

  sortTransactionsDesc(transactions)

  return transactions
}

const storedCategories = parseStoredCategories(
  loadStored<unknown>(CATEGORIES_STORAGE_KEY)
)
const storedTransactions = parseStoredTransactions(
  loadStored<unknown>(TRANSACTIONS_STORAGE_KEY)
)

const categories = ref<Category[]>(
  storedCategories ?? createDefaultCategories()
)
const transactions = ref<Transaction[]>(
  storedTransactions ?? createDefaultTransactions()
)

if (!storedCategories) {
  saveStored(CATEGORIES_STORAGE_KEY, categories.value)
}

if (!storedTransactions) {
  saveStored(TRANSACTIONS_STORAGE_KEY, transactions.value)
}

removeLegacyStorage()

let nextTransactionId = nextId(transactions.value)
let nextCategoryId = nextId(categories.value)

watch(
  categories,
  value => {
    saveStored(CATEGORIES_STORAGE_KEY, value)
  },
  { deep: true }
)

watch(
  transactions,
  value => {
    saveStored(TRANSACTIONS_STORAGE_KEY, value)
  },
  { deep: true }
)

function findInsertIndex(list: Transaction[], transaction: Transaction) {
  let low = 0
  let high = list.length

  while (low < high) {
    const middle = (low + high) >> 1

    if (compareTransactionsDesc(list[middle], transaction) <= 0) {
      low = middle + 1
    } else {
      high = middle
    }
  }

  return low
}

export function useMoneyManager() {
  const totalIncome = computed(() => {
    return roundCurrency(
      transactions.value.reduce((total, transaction) => {
        return transaction.type === 'income'
          ? total + transaction.amount
          : total
      }, 0)
    )
  })

  const totalExpenses = computed(() => {
    return roundCurrency(
      transactions.value.reduce((total, transaction) => {
        return transaction.type === 'expense'
          ? total + transaction.amount
          : total
      }, 0)
    )
  })

  const balance = computed(() => {
    return roundCurrency(totalIncome.value - totalExpenses.value)
  })

  const categoryById = computed(() => {
    const map = new Map<number, Category>()

    for (const category of categories.value) {
      map.set(category.id, category)
    }

    return map
  })

  const transactionsByMonth = computed(() => {
    const map = new Map<string, Transaction[]>()

    for (const transaction of transactions.value) {
      const monthKey = monthKeyFromEpoch(transaction.date)
      const bucket = map.get(monthKey)

      if (bucket) {
        bucket.push(transaction)
      } else {
        map.set(monthKey, [transaction])
      }
    }

    return map
  })

  const monthlyTotals = computed(() => {
    const map = new Map<string, MonthTotals>()

    for (const transaction of transactions.value) {
      const monthKey = monthKeyFromEpoch(transaction.date)
      const totals = map.get(monthKey) ?? { income: 0, expense: 0 }

      if (transaction.type === 'income') {
        totals.income += transaction.amount
      } else {
        totals.expense += transaction.amount
      }

      map.set(monthKey, totals)
    }

    for (const totals of map.values()) {
      totals.income = roundCurrency(totals.income)
      totals.expense = roundCurrency(totals.expense)
    }

    return map
  })

  const transactionMonths = computed(() => {
    return Array.from(transactionsByMonth.value.keys()).sort((a, b) =>
      b.localeCompare(a)
    )
  })

  const availableMonths = computed(() => {
    const months = new Set(transactionMonths.value)
    months.add(currentMonthKey())

    return Array.from(months).sort((a, b) => b.localeCompare(a))
  })

  const incomeCategories = computed(() => {
    return categories.value.filter(category => category.type === 'income')
  })

  const expenseCategories = computed(() => {
    return categories.value.filter(category => category.type === 'expense')
  })

  function getCategoriesByType(type: TransactionType) {
    return categories.value.filter(category => category.type === type)
  }

  function getCategoryById(id: number) {
    return categoryById.value.get(id)
  }

  function getCategoryName(id: number) {
    return categoryById.value.get(id)?.name ?? 'Uncategorized'
  }

  function getCategoryIconId(id: number) {
    return categoryById.value.get(id)?.icon ?? 'other'
  }

  function getTransactionsByMonth(monthKey: string) {
    return transactionsByMonth.value.get(monthKey) ?? EMPTY_TRANSACTIONS
  }

  function getMonthTotals(monthKey: string) {
    return monthlyTotals.value.get(monthKey) ?? EMPTY_MONTH_TOTALS
  }

  function hasCategory(name: string, type: TransactionType) {
    const normalizedName = normalizeCategoryName(name).toLowerCase()

    return categories.value.some(category => {
      return (
        category.type === type && category.name.toLowerCase() === normalizedName
      )
    })
  }

  function addCategory(name: string, type: TransactionType, icon = 'other') {
    const normalizedName = normalizeCategoryName(name)

    if (!normalizedName || !isTransactionType(type)) return null
    if (hasCategory(normalizedName, type)) {
      const existing = categories.value.find(category => {
        return (
          category.type === type &&
          category.name.toLowerCase() === normalizedName.toLowerCase()
        )
      })

      return existing ?? null
    }

    const category: Category = {
      id: nextCategoryId++,
      name: normalizedName,
      type,
      icon: normalizeIconId(icon, resolveDefaultIcon(normalizedName, type))
    }

    categories.value.push(category)

    return category
  }

  function addTransaction(draft: TransactionDraft) {
    const title = draft.title.trim()
    const amount = roundCurrency(draft.amount)

    if (
      !title ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !isTransactionType(draft.type) ||
      !Number.isInteger(draft.categoryId)
    ) {
      return false
    }

    const category = categoryById.value.get(draft.categoryId)
    if (!category || category.type !== draft.type) return false

    const date =
      draft.date !== undefined && isValidCalendarEpoch(draft.date)
        ? normalizeEpochDay(draft.date)
        : todayEpoch()

    const transaction: Transaction = {
      id: nextTransactionId++,
      title,
      amount,
      type: draft.type,
      categoryId: category.id,
      date
    }

    transactions.value.splice(
      findInsertIndex(transactions.value, transaction),
      0,
      transaction
    )

    return true
  }

  function addIncome(
    title: string,
    amount: number,
    categoryId: number,
    date?: number
  ) {
    return addTransaction({
      title,
      amount,
      type: 'income',
      categoryId,
      date
    })
  }

  function addExpense(
    title: string,
    amount: number,
    categoryId: number,
    date?: number
  ) {
    return addTransaction({
      title,
      amount,
      type: 'expense',
      categoryId,
      date
    })
  }

  function removeTransaction(id: number) {
    transactions.value = transactions.value.filter(
      transaction => transaction.id !== id
    )
  }

  return {
    transactions,
    categories,
    incomeCategories,
    expenseCategories,
    transactionsByMonth,
    transactionMonths,
    availableMonths,
    totalIncome,
    totalExpenses,
    balance,
    addCategory,
    getCategoriesByType,
    getCategoryById,
    getCategoryName,
    getCategoryIconId,
    getTransactionsByMonth,
    getMonthTotals,
    addTransaction,
    addIncome,
    addExpense,
    removeTransaction
  }
}
