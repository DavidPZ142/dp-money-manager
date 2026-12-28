import type { TransactionType } from '@/types/transaction'

export type RecurringFrequency = 'daily' | 'weekly' | 'monthly'

export interface RecurringTransaction {
  id: number
  accountId: number
  title: string
  amount: number
  type: TransactionType
  categoryId: number
  frequency: RecurringFrequency
  /** Local wall-clock time in 24-hour HH:mm format. */
  time: string
  /** Weekdays for weekly schedules: 0 = Sunday, 1 = Monday, ..., 6 = Saturday. */
  weekdays: number[]
  /** Calendar days of month for monthly schedules: 1 through 31. */
  monthDays: number[]
  active: boolean
  /** Local epoch ms when the schedule starts (prevents retroactive firing before creation). */
  startAt: number
  /** Scheduled local epoch ms of the most recent occurrence that created a transaction. */
  lastTriggeredAt: number | null
}

export interface RecurringTransactionDraft {
  accountId: number
  title: string
  amount: number
  type: TransactionType
  categoryId: number
  frequency: RecurringFrequency
  time: string
  weekdays: number[]
  monthDays: number[]
  active: boolean
}
