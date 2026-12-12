export type TransactionType = 'income' | 'expense'

export interface Category {
  id: number
  name: string
  type: TransactionType
  icon: string
}

export interface Transaction {
  id: number
  title: string
  amount: number
  type: TransactionType
  categoryId: number
  /** Calendar day as epoch milliseconds anchored to UTC midnight. */
  date: number
}

export interface TransactionDraft {
  title: string
  amount: number
  type: TransactionType
  categoryId: number
  date?: number
}

export interface MonthTotals {
  income: number
  expense: number
}
