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
  category: string
  categoryIcon: string
  date: string
}

export interface TransactionDraft {
  title: string
  amount: number
  type: TransactionType
  category: string
  date?: string
}
