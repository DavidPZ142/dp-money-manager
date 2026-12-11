import { computed, ref } from 'vue'
import type {
  Transaction,
  TransactionDraft,
  TransactionType
} from '@/types/transaction'
import { isoDaysAgo, todayISO } from '@/utils/format'

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100
}

const transactions = ref<Transaction[]>([
  {
    id: 1,
    title: 'Salary',
    amount: 2450,
    type: 'income',
    date: isoDaysAgo(9)
  },
  {
    id: 2,
    title: 'Groceries',
    amount: 128.4,
    type: 'expense',
    date: isoDaysAgo(4)
  },
  {
    id: 3,
    title: 'Freelance project',
    amount: 480,
    type: 'income',
    date: isoDaysAgo(2)
  },
  {
    id: 4,
    title: 'Transport',
    amount: 36.5,
    type: 'expense',
    date: isoDaysAgo(1)
  },
  {
    id: 5,
    title: 'Coffee',
    amount: 12.75,
    type: 'expense',
    date: todayISO()
  }
])

let nextTransactionId =
  transactions.value.reduce((maxId, transaction) => {
    return Math.max(maxId, transaction.id)
  }, 0) + 1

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

  function addTransaction(draft: TransactionDraft) {
    const title = draft.title.trim()
    const amount = roundCurrency(draft.amount)

    if (!title || !Number.isFinite(amount) || amount <= 0) return false

    transactions.value.unshift({
      id: nextTransactionId++,
      title,
      amount,
      type: draft.type,
      date: draft.date || todayISO()
    })

    return true
  }

  function addIncome(title: string, amount: number, date?: string) {
    return addTransaction({ title, amount, type: 'income', date })
  }

  function addExpense(title: string, amount: number, date?: string) {
    return addTransaction({ title, amount, type: 'expense', date })
  }

  function removeTransaction(id: number) {
    transactions.value = transactions.value.filter(
      transaction => transaction.id !== id
    )
  }

  return {
    transactions,
    totalIncome,
    totalExpenses,
    balance,
    addTransaction,
    addIncome,
    addExpense,
    removeTransaction
  }
}
