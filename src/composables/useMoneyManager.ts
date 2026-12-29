import { computed, ref, watch } from 'vue'
import { useUserProfile } from '@/composables/useUserProfile'
import { MESSAGES, interpolate } from '@/i18n'
import {
  ACCOUNT_NAME_MAX_LENGTH,
  DEFAULT_ACCOUNT_ICON,
  DEFAULT_ACCOUNT_ID,
  DEFAULT_ACCOUNT_NAME
} from '@/constants/accounts'
import {
  DEFAULT_CATEGORY_ICON,
  getCategoryIcon
} from '@/constants/categoryIcons'
import type {
  Account,
  AccountUpdate,
  Category,
  CategoryUpdate,
  MonthTotals,
  Transaction,
  TransactionDraft,
  TransactionType
} from '@/types/transaction'
import type {
  CategorySpending,
  DailySpendingPoint,
  MonthlyTrendPoint
} from '@/types/charts'
import {
  currentMonthKey,
  isValidCalendarEpoch,
  monthBoundsISO,
  monthKeyFromEpoch,
  normalizeEpochDay,
  shiftMonthKey,
  todayEpoch
} from '@/utils/date'

const CATEGORIES_STORAGE_KEY = 'mm.categories.v2'
const TRANSACTIONS_STORAGE_KEY = 'mm.transactions.v2'
const ACCOUNTS_STORAGE_KEY = 'mm.accounts.v1'
const CURRENT_ACCOUNT_STORAGE_KEY = 'mm.currentAccount.v1'
const ACCOUNT_TRANSACTIONS_KEY_PREFIX = 'mm.transactions.v2.account.'
const LEGACY_STORAGE_KEYS = ['mm.categories.v1', 'mm.transactions.v1']

const EMPTY_TRANSACTIONS: Transaction[] = []
const EMPTY_MONTH_TOTALS: MonthTotals = { income: 0, expense: 0 }

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100
}

function isTransactionType(value: unknown): value is TransactionType {
  return value === 'income' || value === 'expense'
}

function normalizeName(value: unknown) {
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

function createDefaultAccount(): Account {
  return {
    id: DEFAULT_ACCOUNT_ID,
    name: DEFAULT_ACCOUNT_NAME,
    icon: DEFAULT_ACCOUNT_ICON
  }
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

function nextId(items: Array<{ id: number }>) {
  return items.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1
}

/** Returns the storage key that holds the transaction list of an account. */
function accountTransactionsKey(accountId: number) {
  return accountId === DEFAULT_ACCOUNT_ID
    ? TRANSACTIONS_STORAGE_KEY
    : `${ACCOUNT_TRANSACTIONS_KEY_PREFIX}${accountId}`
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

function removeStored(key: string) {
  if (!canUseStorage()) return

  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore storage errors. Removing a key is best-effort cleanup.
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

function parseStoredAccounts(value: unknown): Account[] {
  const accounts: Account[] = []
  const seenIds = new Set<number>()
  const seenNames = new Set<string>()

  if (Array.isArray(value)) {
    for (const item of value) {
      if (!item || typeof item !== 'object') continue

      const record = item as Record<string, unknown>
      const id = Number(record.id)
      const name = normalizeName(record.name)

      if (!Number.isInteger(id) || id <= 0 || !name || seenIds.has(id)) {
        continue
      }

      const nameKey = name.toLowerCase()
      if (seenNames.has(nameKey)) continue

      seenIds.add(id)
      seenNames.add(nameKey)
      accounts.push({
        id,
        name,
        icon: normalizeIconId(record.icon, DEFAULT_ACCOUNT_ICON)
      })
    }
  }

  if (!accounts.some(account => account.id === DEFAULT_ACCOUNT_ID)) {
    accounts.unshift(createDefaultAccount())
  }

  return accounts.sort((a, b) => a.id - b.id)
}

function parseStoredCategories(value: unknown): Category[] | null {
  if (!Array.isArray(value)) return null

  const categories: Category[] = []
  const seen = new Set<string>()

  for (const item of value) {
    if (!item || typeof item !== 'object') continue

    const record = item as Record<string, unknown>
    const id = Number(record.id)
    const name = normalizeName(record.name)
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

function removeOrphanAccountTransactions(accountIds: Set<number>) {
  if (!canUseStorage()) return

  try {
    const orphanKeys: string[] = []

    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index)
      if (!key || !key.startsWith(ACCOUNT_TRANSACTIONS_KEY_PREFIX)) continue

      const accountId = Number(
        key.slice(ACCOUNT_TRANSACTIONS_KEY_PREFIX.length)
      )
      if (!Number.isInteger(accountId) || !accountIds.has(accountId)) {
        orphanKeys.push(key)
      }
    }

    for (const key of orphanKeys) {
      window.localStorage.removeItem(key)
    }
  } catch {
    // Ignore storage errors. Orphan cleanup is optional maintenance.
  }
}

const storedCategories = parseStoredCategories(
  loadStored<unknown>(CATEGORIES_STORAGE_KEY)
)
const accounts = ref<Account[]>(
  parseStoredAccounts(loadStored<unknown>(ACCOUNTS_STORAGE_KEY))
)

function loadTransactionsForAccount(account: Account) {
  return (
    parseStoredTransactions(
      loadStored<unknown>(accountTransactionsKey(account.id))
    ) ?? []
  )
}

const initialTransactionsByAccount: Record<number, Transaction[]> = {}
for (const account of accounts.value) {
  initialTransactionsByAccount[account.id] = loadTransactionsForAccount(account)
}

const transactionsByAccount = ref<Record<number, Transaction[]>>(
  initialTransactionsByAccount
)

const storedCurrentAccountId = Number(
  loadStored<unknown>(CURRENT_ACCOUNT_STORAGE_KEY)
)
const currentAccountId = ref<number>(
  accounts.value.some(account => account.id === storedCurrentAccountId)
    ? storedCurrentAccountId
    : DEFAULT_ACCOUNT_ID
)

const categories = ref<Category[]>(
  storedCategories ?? createDefaultCategories()
)

if (!storedCategories) {
  saveStored(CATEGORIES_STORAGE_KEY, categories.value)
}

saveStored(ACCOUNTS_STORAGE_KEY, accounts.value)
saveStored(CURRENT_ACCOUNT_STORAGE_KEY, currentAccountId.value)

for (const account of accounts.value) {
  saveStored(
    accountTransactionsKey(account.id),
    transactionsByAccount.value[account.id]
  )
}

removeLegacyStorage()
removeOrphanAccountTransactions(
  new Set(accounts.value.map(account => account.id))
)

function highestTransactionId() {
  let highest = 0

  for (const list of Object.values(transactionsByAccount.value)) {
    for (const transaction of list) {
      if (transaction.id > highest) highest = transaction.id
    }
  }

  return highest
}

let nextTransactionId = highestTransactionId() + 1
let nextAccountId = nextId(accounts.value)
let nextCategoryId = nextId(categories.value)

watch(
  categories,
  value => {
    saveStored(CATEGORIES_STORAGE_KEY, value)
  },
  { deep: true }
)

watch(
  accounts,
  value => {
    saveStored(ACCOUNTS_STORAGE_KEY, value)
  },
  { deep: true }
)

watch(currentAccountId, value => {
  saveStored(CURRENT_ACCOUNT_STORAGE_KEY, value)
})

watch(
  transactionsByAccount,
  value => {
    for (const [accountId, list] of Object.entries(value)) {
      saveStored(accountTransactionsKey(Number(accountId)), list)
    }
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
  const currentAccount = computed(() => {
    return (
      accounts.value.find(account => account.id === currentAccountId.value) ??
      accounts.value.find(account => account.id === DEFAULT_ACCOUNT_ID)
    )
  })

  // Transactions of the active account. Every derived index below reads this
  // list, so totals and month views are scoped to the selected account.
  const transactions = computed(() => {
    return (
      transactionsByAccount.value[currentAccountId.value] ?? EMPTY_TRANSACTIONS
    )
  })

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

  const totalAllAccountsBalance = computed(() => {
    return roundCurrency(
      accounts.value.reduce((sum, account) => {
        return sum + getAccountBalance(account.id)
      }, 0)
    )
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

  function getAccountById(id: number) {
    return accounts.value.find(account => account.id === id)
  }

  function getAccountTransactions(id: number) {
    return transactionsByAccount.value[id] ?? EMPTY_TRANSACTIONS
  }

  function getAccountTransactionCount(id: number) {
    return getAccountTransactions(id).length
  }

  function getAccountBalance(id: number) {
    return roundCurrency(
      getAccountTransactions(id).reduce((total, transaction) => {
        return transaction.type === 'income'
          ? total + transaction.amount
          : total - transaction.amount
      }, 0)
    )
  }

  function hasAccount(name: string, exceptId?: number) {
    const normalizedName = normalizeName(name).toLowerCase()
    if (!normalizedName) return false

    return accounts.value.some(account => {
      return (
        account.id !== exceptId && account.name.toLowerCase() === normalizedName
      )
    })
  }

  function selectAccount(id: number) {
    if (!accounts.value.some(account => account.id === id)) return false

    currentAccountId.value = id
    return true
  }

  function addAccount(name: string, icon = DEFAULT_ACCOUNT_ICON) {
    const normalizedName = normalizeName(name)

    if (!normalizedName || normalizedName.length > ACCOUNT_NAME_MAX_LENGTH) {
      return null
    }
    if (hasAccount(normalizedName)) return null

    const account: Account = {
      id: nextAccountId++,
      name: normalizedName,
      icon: normalizeIconId(icon, DEFAULT_ACCOUNT_ICON)
    }

    accounts.value.push(account)
    transactionsByAccount.value[account.id] = []
    // Create the account's transaction list on disk immediately.
    saveStored(accountTransactionsKey(account.id), [])
    currentAccountId.value = account.id

    return account
  }

  function updateAccount(id: number, updates: AccountUpdate) {
    const account = getAccountById(id)
    if (!account) return false

    const nextName =
      updates.name === undefined ? account.name : normalizeName(updates.name)

    if (!nextName || nextName.length > ACCOUNT_NAME_MAX_LENGTH) return false
    if (hasAccount(nextName, id)) return false

    account.name = nextName

    if (updates.icon !== undefined) {
      account.icon = normalizeIconId(updates.icon, account.icon)
    }

    return true
  }

  function removeAccount(id: number) {
    if (id === DEFAULT_ACCOUNT_ID) return false
    if (!accounts.value.some(account => account.id === id)) return false

    accounts.value = accounts.value.filter(account => account.id !== id)
    delete transactionsByAccount.value[id]
    removeStored(accountTransactionsKey(id))

    if (currentAccountId.value === id) {
      currentAccountId.value = DEFAULT_ACCOUNT_ID
    }

    return true
  }

  function getCategoriesByType(type: TransactionType) {
    return categories.value.filter(category => category.type === type)
  }

  function getCategoryById(id: number) {
    return categoryById.value.get(id)
  }

  function getCategoryName(id: number) {
    const { language } = useUserProfile()
    return (
      categoryById.value.get(id)?.name ??
      MESSAGES[language.value].common.uncategorized
    )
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

  /**
   * Expenses of a month grouped by category, sorted from highest to lowest.
   * Categories without spending are excluded.
   */
  function getExpenseBreakdown(monthKey: string): CategorySpending[] {
    const list = transactionsByMonth.value.get(monthKey) ?? EMPTY_TRANSACTIONS
    const amounts = new Map<number, number>()
    let total = 0

    for (const transaction of list) {
      if (transaction.type !== 'expense') continue

      const nextAmount =
        (amounts.get(transaction.categoryId) ?? 0) + transaction.amount
      amounts.set(transaction.categoryId, nextAmount)
      total += transaction.amount
    }

    if (total <= 0) return []

    const breakdown: CategorySpending[] = []

    for (const [categoryId, rawAmount] of amounts) {
      const amount = roundCurrency(rawAmount)
      if (amount <= 0) continue

      breakdown.push({
        categoryId,
        name: getCategoryName(categoryId),
        icon: getCategoryIconId(categoryId),
        amount,
        share: amount / total
      })
    }

    return breakdown.sort((a, b) => {
      if (a.amount !== b.amount) return b.amount - a.amount
      return a.categoryId - b.categoryId
    })
  }

  /**
   * Expense total for every calendar day of a month, including days without
   * spending. Days are read with UTC getters because transaction dates are
   * anchored to UTC midnight.
   */
  function getDailySpending(monthKey: string): DailySpendingPoint[] {
    const list = transactionsByMonth.value.get(monthKey) ?? EMPTY_TRANSACTIONS
    const { start, end } = monthBoundsISO(monthKey)
    const lastDay = Number(end.slice(-2))
    const monthPrefix = start.slice(0, 8)
    const amounts = Array.from({ length: lastDay }, () => 0)

    for (const transaction of list) {
      if (transaction.type !== 'expense') continue

      const day = new Date(transaction.date).getUTCDate()
      if (day < 1 || day > lastDay) continue

      amounts[day - 1] += transaction.amount
    }

    return amounts.map((rawAmount, index) => ({
      day: index + 1,
      date: `${monthPrefix}${String(index + 1).padStart(2, '0')}`,
      expense: roundCurrency(rawAmount)
    }))
  }

  /** Income and expense totals for a window of months ending at endMonthKey. */
  function getMonthlyTrend(
    endMonthKey: string,
    count = 6
  ): MonthlyTrendPoint[] {
    const safeCount = Math.max(1, Math.floor(count))
    const points: MonthlyTrendPoint[] = []

    for (let offset = safeCount - 1; offset >= 0; offset -= 1) {
      const monthKey = shiftMonthKey(endMonthKey, -offset)
      const totals = monthlyTotals.value.get(monthKey) ?? EMPTY_MONTH_TOTALS

      points.push({
        monthKey,
        income: totals.income,
        expense: totals.expense
      })
    }

    return points
  }

  function hasCategory(name: string, type: TransactionType, exceptId?: number) {
    const normalizedName = normalizeName(name).toLowerCase()

    return categories.value.some(category => {
      if (exceptId !== undefined && category.id === exceptId) return false
      return (
        category.type === type && category.name.toLowerCase() === normalizedName
      )
    })
  }

  function getCategoryUsageCount(id: number) {
    let count = 0

    for (const list of Object.values(transactionsByAccount.value)) {
      for (const transaction of list) {
        if (transaction.categoryId === id) count += 1
      }
    }

    return count
  }

  function addCategory(name: string, type: TransactionType, icon = 'other') {
    const normalizedName = normalizeName(name)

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

  function updateCategory(id: number, patch: CategoryUpdate) {
    const category = categoryById.value.get(id)
    if (!category) return false

    const nextName =
      patch.name !== undefined ? normalizeName(patch.name) : category.name
    if (!nextName) return false
    if (hasCategory(nextName, category.type, id)) return false

    category.name = nextName
    if (patch.icon !== undefined) {
      category.icon = normalizeIconId(patch.icon, category.icon)
    }

    return true
  }

  function removeCategory(id: number, replacementCategoryId?: number) {
    const category = categoryById.value.get(id)
    if (!category) return false

    const sameType = categories.value.filter(
      item => item.type === category.type
    )
    if (sameType.length <= 1) return false

    const usageCount = getCategoryUsageCount(id)
    if (usageCount > 0) {
      if (replacementCategoryId === undefined || replacementCategoryId === id) {
        return false
      }

      const replacement = categoryById.value.get(replacementCategoryId)
      if (!replacement || replacement.type !== category.type) return false

      for (const list of Object.values(transactionsByAccount.value)) {
        for (const transaction of list) {
          if (transaction.categoryId === id) {
            transaction.categoryId = replacement.id
          }
        }
      }
    }

    categories.value = categories.value.filter(item => item.id !== id)

    return true
  }

  function addTransactionToAccount(accountId: number, draft: TransactionDraft) {
    if (!accounts.value.some(account => account.id === accountId)) return false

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

    const existing = transactionsByAccount.value[accountId]
    if (existing) {
      existing.splice(findInsertIndex(existing, transaction), 0, transaction)
    } else {
      transactionsByAccount.value[accountId] = [transaction]
    }

    return true
  }

  function addTransaction(draft: TransactionDraft) {
    return addTransactionToAccount(currentAccountId.value, draft)
  }

  function resolveTransferCategory(type: TransactionType) {
    const existing = categories.value.find(
      category => category.type === type && category.icon === 'transfer'
    )
    if (existing) return existing

    const { language } = useUserProfile()
    const name = MESSAGES[language.value].transfer.categoryName
    return addCategory(name, type, 'transfer')
  }

  /**
   * Moves money between two accounts by recording an expense in the source
   * account and an income in the destination account.
   */
  function transferBetweenAccounts(payload: {
    fromAccountId: number
    toAccountId: number
    amount: number
    title?: string
    date?: number
  }) {
    const fromAccount = getAccountById(payload.fromAccountId)
    const toAccount = getAccountById(payload.toAccountId)
    const amount = roundCurrency(payload.amount)

    if (
      !fromAccount ||
      !toAccount ||
      fromAccount.id === toAccount.id ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return null
    }

    const outCategory = resolveTransferCategory('expense')
    const inCategory = resolveTransferCategory('income')
    if (!outCategory || !inCategory) return null

    const { language } = useUserProfile()
    const transferCopy = MESSAGES[language.value].transfer
    const customTitle = payload.title?.trim() ?? ''

    const outTitle =
      customTitle ||
      interpolate(transferCopy.defaultOutTitle, { account: toAccount.name })
    const inTitle =
      customTitle ||
      interpolate(transferCopy.defaultInTitle, { account: fromAccount.name })

    const date =
      payload.date !== undefined && isValidCalendarEpoch(payload.date)
        ? normalizeEpochDay(payload.date)
        : todayEpoch()

    const outAdded = addTransactionToAccount(fromAccount.id, {
      title: outTitle,
      amount,
      type: 'expense',
      categoryId: outCategory.id,
      date
    })
    if (!outAdded) return null

    const inAdded = addTransactionToAccount(toAccount.id, {
      title: inTitle,
      amount,
      type: 'income',
      categoryId: inCategory.id,
      date
    })
    if (!inAdded) return null

    return { monthKey: monthKeyFromEpoch(date) }
  }

  function updateTransaction(
    id: number,
    draft: TransactionDraft,
    targetAccountId?: number
  ) {
    const sourceAccountId = currentAccountId.value
    const list = transactionsByAccount.value[sourceAccountId]
    if (!list) return false

    const index = list.findIndex(transaction => transaction.id === id)
    if (index === -1) return false

    const destinationAccountId = targetAccountId ?? sourceAccountId
    if (!accounts.value.some(account => account.id === destinationAccountId)) {
      return false
    }

    const existing = list[index]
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
        : existing.date

    const updated: Transaction = {
      id: existing.id,
      title,
      amount,
      type: draft.type,
      categoryId: category.id,
      date
    }

    list.splice(index, 1)

    if (destinationAccountId === sourceAccountId) {
      list.splice(findInsertIndex(list, updated), 0, updated)
    } else {
      const targetList = transactionsByAccount.value[destinationAccountId]
      if (targetList) {
        targetList.splice(findInsertIndex(targetList, updated), 0, updated)
      } else {
        transactionsByAccount.value[destinationAccountId] = [updated]
      }
    }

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
    const accountId = currentAccountId.value
    const list = transactionsByAccount.value[accountId]
    if (!list) return

    transactionsByAccount.value[accountId] = list.filter(
      transaction => transaction.id !== id
    )
  }

  /**
   * Atomically replaces accounts, active account, categories, and per-account
   * transactions from an imported backup, normalizing every record and
   * removing orphan account transaction keys from localStorage.
   */
  function replaceAllData(payload: {
    accounts: unknown
    currentAccountId: unknown
    categories: unknown
    transactionsByAccount: Record<string, unknown>
  }) {
    const nextAccounts = parseStoredAccounts(payload.accounts)
    const nextCategories =
      parseStoredCategories(payload.categories) ?? createDefaultCategories()

    const nextTransactions: Record<number, Transaction[]> = {}
    for (const account of nextAccounts) {
      const rawList = payload.transactionsByAccount[String(account.id)]
      nextTransactions[account.id] = parseStoredTransactions(rawList) ?? []
    }

    const requestedAccountId = Number(payload.currentAccountId)
    const nextCurrentAccountId = nextAccounts.some(
      account => account.id === requestedAccountId
    )
      ? requestedAccountId
      : DEFAULT_ACCOUNT_ID

    accounts.value = nextAccounts
    categories.value = nextCategories
    transactionsByAccount.value = nextTransactions
    currentAccountId.value = nextCurrentAccountId

    nextTransactionId = highestTransactionId() + 1
    nextAccountId = nextId(nextAccounts)
    nextCategoryId = nextId(nextCategories)

    saveStored(ACCOUNTS_STORAGE_KEY, nextAccounts)
    saveStored(CATEGORIES_STORAGE_KEY, nextCategories)
    saveStored(CURRENT_ACCOUNT_STORAGE_KEY, nextCurrentAccountId)
    for (const account of nextAccounts) {
      saveStored(
        accountTransactionsKey(account.id),
        nextTransactions[account.id]
      )
    }

    removeOrphanAccountTransactions(
      new Set(nextAccounts.map(account => account.id))
    )
  }

  return {
    accounts,
    currentAccountId,
    currentAccount,
    transactions,
    transactionsByAccount,
    categories,
    incomeCategories,
    expenseCategories,
    transactionsByMonth,
    transactionMonths,
    availableMonths,
    totalIncome,
    totalExpenses,
    balance,
    totalAllAccountsBalance,
    getAccountById,
    getAccountTransactions,
    getAccountBalance,
    getAccountTransactionCount,
    hasAccount,
    selectAccount,
    addAccount,
    updateAccount,
    removeAccount,
    hasCategory,
    addCategory,
    updateCategory,
    removeCategory,
    getCategoryUsageCount,
    getCategoriesByType,
    getCategoryById,
    getCategoryName,
    getCategoryIconId,
    getTransactionsByMonth,
    getMonthTotals,
    getExpenseBreakdown,
    getDailySpending,
    getMonthlyTrend,
    addTransaction,
    addTransactionToAccount,
    transferBetweenAccounts,
    updateTransaction,
    addIncome,
    addExpense,
    removeTransaction,
    replaceAllData
  }
}
