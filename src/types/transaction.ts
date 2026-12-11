export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: number
  title: string
  amount: number
  type: TransactionType
  date: string
}

export interface TransactionDraft {
  title: string
  amount: number
  type: TransactionType
  date?: string
}
