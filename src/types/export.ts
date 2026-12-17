import type { TransactionType } from '@/types/transaction'

export type ExportFormat = 'csv' | 'json'

export type ExportScope = 'account' | 'all'

export type ExportPreset =
  | 'this-month'
  | 'last-month'
  | 'last-3-months'
  | 'this-year'
  | 'all-time'

/** One flat export row shared by the CSV and JSON writers. */
export interface ExportRow {
  account: string
  title: string
  amount: number
  type: TransactionType
  category: string
  /** Calendar day as YYYY-MM-DD, anchored to UTC midnight. */
  date: string
}
