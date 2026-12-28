import { useUserProfile } from '@/composables/useUserProfile'
import { getIntlLocale } from '@/i18n/types'
import type { TransactionType } from '@/types/transaction'
import { monthKeyToEpoch } from '@/utils/date'

const { showCents, language } = useUserProfile()

const amountFormatters = new Map<string, Intl.NumberFormat>()
const wholeAmountFormatters = new Map<string, Intl.NumberFormat>()
const shortDateFormatters = new Map<string, Intl.DateTimeFormat>()
const monthFormatters = new Map<string, Intl.DateTimeFormat>()
const shortMonthFormatters = new Map<string, Intl.DateTimeFormat>()
const percentFormatters = new Map<string, Intl.NumberFormat>()
const compactAmountFormatters = new Map<string, Intl.NumberFormat>()

function getCached<T>(map: Map<string, T>, key: string, create: () => T): T {
  const existing = map.get(key)
  if (existing) return existing
  const created = create()
  map.set(key, created)
  return created
}

function activeIntlLocale() {
  return getIntlLocale(language.value)
}

export function formatCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0
  const withCents = showCents.value
  const magnitude = withCents
    ? Math.round(Math.abs(safeValue) * 100) / 100
    : Math.round(Math.abs(safeValue))
  const sign = safeValue < 0 && magnitude > 0 ? '-' : ''
  const locale = activeIntlLocale()
  const formatter = withCents
    ? getCached(
        amountFormatters,
        locale,
        () =>
          new Intl.NumberFormat(locale, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })
      )
    : getCached(
        wholeAmountFormatters,
        locale,
        () =>
          new Intl.NumberFormat(locale, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
          })
      )

  return `${sign}$${formatter.format(magnitude)}`
}

/** Short currency label for chart axes (for example `$25` or `$1.2K`). */
export function formatCompactCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0
  const sign = safeValue < 0 ? '-' : ''
  const locale = activeIntlLocale()
  const formatter = getCached(
    compactAmountFormatters,
    locale,
    () =>
      new Intl.NumberFormat(locale, {
        notation: 'compact',
        maximumFractionDigits: 1
      })
  )

  return `${sign}$${formatter.format(Math.abs(safeValue))}`
}

export function formatSignedCurrency(amount: number, type: TransactionType) {
  const sign = type === 'income' ? '+' : '-'

  return `${sign}${formatCurrency(amount)}`
}

export function formatDate(epoch: number) {
  if (!Number.isFinite(epoch)) return ''
  const locale = activeIntlLocale()
  const formatter = getCached(
    shortDateFormatters,
    locale,
    () =>
      new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        timeZone: 'UTC'
      })
  )

  return formatter.format(new Date(epoch)).replace('.', '')
}

function capitalizeFirst(value: string) {
  return value.length > 0 ? value[0].toUpperCase() + value.slice(1) : value
}

export function formatMonthLabel(monthKey: string) {
  const locale = activeIntlLocale()
  const formatter = getCached(
    monthFormatters,
    locale,
    () =>
      new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
      })
  )

  return capitalizeFirst(
    formatter
      .format(new Date(monthKeyToEpoch(monthKey)))
      .replace(/\s+de\s+/i, ' ')
  )
}

export function formatCompactMonthLabel(monthKey: string) {
  const epoch = monthKeyToEpoch(monthKey)
  const shortMonth = formatShortMonthLabel(monthKey)
  const year = new Date(epoch).getUTCFullYear()

  return `${shortMonth} ${year}`
}

export function formatShortMonthLabel(monthKey: string) {
  const locale = activeIntlLocale()
  const formatter = getCached(
    shortMonthFormatters,
    locale,
    () =>
      new Intl.DateTimeFormat(locale, {
        month: 'short',
        timeZone: 'UTC'
      })
  )

  return capitalizeFirst(
    formatter.format(new Date(monthKeyToEpoch(monthKey))).replace('.', '')
  )
}

export function formatPercent(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0
  const locale = activeIntlLocale()
  const formatter = getCached(
    percentFormatters,
    locale,
    () =>
      new Intl.NumberFormat(locale, {
        style: 'percent',
        maximumFractionDigits: 1
      })
  )

  return formatter.format(safeValue)
}
