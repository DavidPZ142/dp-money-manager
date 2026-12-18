export type DashboardView = 'activity' | 'categories' | 'daily' | 'trend'

export interface CategorySpending {
  categoryId: number
  name: string
  icon: string
  amount: number
  /** Share of the month's expenses, between 0 and 1. */
  share: number
}

export interface MonthlyTrendPoint {
  monthKey: string
  income: number
  expense: number
}

export interface DailySpendingPoint {
  day: number
  /** Calendar day as a YYYY-MM-DD string. */
  date: string
  expense: number
}
