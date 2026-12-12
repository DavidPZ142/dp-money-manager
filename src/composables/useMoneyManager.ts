import { computed, ref, watch } from 'vue'
import {
  DEFAULT_CATEGORY_ICON,
  getCategoryIcon
} from '@/constants/categoryIcons'
import type {
  Category,
  Transaction,
  TransactionDraft,
  TransactionType
} from '@/types/transaction'
import { isoDaysAgo, todayISO } from '@/utils/format'

const CATEGORIES_STORAGE_KEY = 'mm.categories.v1'
const TRANSACTIONS_STORAGE_KEY = 'mm.transactions.v1'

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
  return [
    {
      id: 1,
      title: 'Salary',
      amount: 2450,
      type: 'income',
      category: 'Salary',
      categoryIcon: 'salary',
      date: isoDaysAgo(9)
    },
    {
      id: 2,
      title: 'Groceries',
      amount: 128.4,
      type: 'expense',
      category: 'Food',
      categoryIcon: 'food',
      date: isoDaysAgo(4)
    },
    {
      id: 3,
      title: 'Freelance project',
      amount: 480,
      type: 'income',
      category: 'Freelance',
      categoryIcon: 'briefcase',
      date: isoDaysAgo(2)
    },
    {
      id: 4,
      title: 'Transport',
      amount: 36.5,
      type: 'expense',
      category: 'Transport',
      categoryIcon: 'transport',
      date: isoDaysAgo(1)
    },
    {
      id: 5,
      title: 'Coffee',
      amount: 12.75,
      type: 'expense',
      category: 'Food',
      categoryIcon: 'food',
      date: todayISO()
    }
  ]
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

  for (const item of value) {
    if (!item || typeof item !== 'object') continue

    const record = item as Record<string, unknown>
    const id = Number(record.id)
    const title = typeof record.title === 'string' ? record.title.trim() : ''
    const amount = roundCurrency(Number(record.amount))
    const type = record.type
    const category = normalizeCategoryName(record.category)
    const date = typeof record.date === 'string' ? record.date : ''

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !title ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !isTransactionType(type) ||
      !category ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      continue
    }

    transactions.push({
      id,
      title,
      amount,
      type,
      category,
      categoryIcon: normalizeIconId(
        record.categoryIcon,
        resolveDefaultIcon(category, type)
      ),
      date
    })
  }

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

function sumByType(type: TransactionType) {
  return transactions.value.reduce((total, transaction) => {
    return transaction.type === type ? total + transaction.amount : total
  }, 0)
}

export function useMoneyManager() {
  const totalIncome = computed(() => roundCurrency(sumByType('income')))
  const totalExpenses = computed(() => roundCurrency(sumByType('expense')))
  const balance = computed(() => {
    return roundCurrency(totalIncome.value - totalExpenses.value)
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

  function getCategoryIconId(name: string, type: TransactionType) {
    const normalizedName = normalizeCategoryName(name).toLowerCase()
    const match = categories.value.find(category => {
      return (
        category.type === type && category.name.toLowerCase() === normalizedName
      )
    })

    return match?.icon ?? resolveDefaultIcon(name, type)
  }

  function addTransaction(draft: TransactionDraft) {
    const title = draft.title.trim()
    const amount = roundCurrency(draft.amount)
    const category = normalizeCategoryName(draft.category)

    if (
      !title ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !isTransactionType(draft.type) ||
      !category
    ) {
      return false
    }

    if (!hasCategory(category, draft.type)) {
      addCategory(category, draft.type)
    }

    transactions.value.unshift({
      id: nextTransactionId++,
      title,
      amount,
      type: draft.type,
      category,
      categoryIcon: getCategoryIconId(category, draft.type),
      date: draft.date || todayISO()
    })

    return true
  }

  function addIncome(
    title: string,
    amount: number,
    category: string,
    date?: string
  ) {
    return addTransaction({ title, amount, type: 'income', category, date })
  }

  function addExpense(
    title: string,
    amount: number,
    category: string,
    date?: string
  ) {
    return addTransaction({ title, amount, type: 'expense', category, date })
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
    totalIncome,
    totalExpenses,
    balance,
    addCategory,
    getCategoriesByType,
    addTransaction,
    addIncome,
    addExpense,
    removeTransaction
  }
}
