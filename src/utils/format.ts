import type { TransactionType } from '@/types/transaction'
import { monthKeyToEpoch } from '@/utils/date'

const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: 'short',
  timeZone: 'UTC'
})

const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC'
})

export function formatCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0
  const sign = safeValue < 0 ? '-' : ''

  return `${sign}$${amountFormatter.format(Math.abs(safeValue))}`
}

export function formatSignedCurrency(amount: number, type: TransactionType) {
  const sign = type === 'income' ? '+' : '-'

  return `${sign}${formatCurrency(amount)}`
}

export function formatDate(epoch: number) {
  if (!Number.isFinite(epoch)) return ''

  return shortDateFormatter.format(new Date(epoch)).replace('.', '')
}

export function formatMonthLabel(monthKey: string) {
  return monthFormatter.format(new Date(monthKeyToEpoch(monthKey)))
}
