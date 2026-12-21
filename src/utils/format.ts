import { useUserProfile } from '@/composables/useUserProfile'
import type { TransactionType } from '@/types/transaction'
import { monthKeyToEpoch } from '@/utils/date'

const { showCents } = useUserProfile()

const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const wholeAmountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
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

const shortMonthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  timeZone: 'UTC'
})

const percentFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 1
})

const compactAmountFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1
})

export function formatCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0
  const withCents = showCents.value
  const magnitude = withCents
    ? Math.round(Math.abs(safeValue) * 100) / 100
    : Math.round(Math.abs(safeValue))
  const sign = safeValue < 0 && magnitude > 0 ? '-' : ''
  const formatter = withCents ? amountFormatter : wholeAmountFormatter

  return `${sign}$${formatter.format(magnitude)}`
}

/** Short currency label for chart axes (for example `$25` or `$1.2K`). */
export function formatCompactCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0
  const sign = safeValue < 0 ? '-' : ''

  return `${sign}$${compactAmountFormatter.format(Math.abs(safeValue))}`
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

export function formatShortMonthLabel(monthKey: string) {
  return shortMonthFormatter
    .format(new Date(monthKeyToEpoch(monthKey)))
    .replace('.', '')
}

export function formatPercent(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0

  return percentFormatter.format(safeValue)
}
