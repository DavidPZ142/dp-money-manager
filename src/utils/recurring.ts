import type { TranslationKey } from '@/composables/useI18n'
import type {
  RecurringFrequency,
  RecurringTransaction
} from '@/types/recurring'

const TIME_PATTERN = /^(\d{2}):(\d{2})$/
const MAX_CATCHUP_DAYS = 90
const MAX_OCCURRENCES_PER_RUN = 120
const DEFAULT_TIME = '09:00'

export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const

export function isRecurringFrequency(
  value: unknown
): value is RecurringFrequency {
  return value === 'daily' || value === 'weekly' || value === 'monthly'
}

export function normalizeTime(value: unknown, fallback = DEFAULT_TIME) {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  const match = TIME_PATTERN.exec(trimmed)
  if (!match) return fallback

  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return fallback

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export function parseTime(time: string) {
  const normalized = normalizeTime(time)
  const [hourStr, minuteStr] = normalized.split(':')
  return {
    hour: Number(hourStr),
    minute: Number(minuteStr)
  }
}

export function normalizeWeekdays(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  const unique = new Set<number>()

  for (const item of value) {
    const day = Number(item)
    if (Number.isInteger(day) && day >= 0 && day <= 6) {
      unique.add(day)
    }
  }

  return Array.from(unique).sort((a, b) => {
    return (
      WEEKDAY_ORDER.indexOf(a as (typeof WEEKDAY_ORDER)[number]) -
      WEEKDAY_ORDER.indexOf(b as (typeof WEEKDAY_ORDER)[number])
    )
  })
}

export function normalizeMonthDays(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  const unique = new Set<number>()

  for (const item of value) {
    const day = Number(item)
    if (Number.isInteger(day) && day >= 1 && day <= 31) {
      unique.add(day)
    }
  }

  return Array.from(unique).sort((a, b) => a - b)
}

function daysInLocalMonth(year: number, monthIndex: number) {
  return new Date(year, monthIndex + 1, 0).getDate()
}

function buildLocalDateTime(
  year: number,
  monthIndex: number,
  day: number,
  hour: number,
  minute: number
) {
  return new Date(year, monthIndex, day, hour, minute, 0, 0)
}

function matchesMonthlyDay(
  year: number,
  monthIndex: number,
  day: number,
  monthDays: number[]
) {
  const lastDay = daysInLocalMonth(year, monthIndex)

  for (const target of monthDays) {
    const clamped = Math.min(target, lastDay)
    if (clamped === day) return true
  }

  return false
}

export function matchesScheduleDay(
  rule: Pick<RecurringTransaction, 'frequency' | 'weekdays' | 'monthDays'>,
  date: Date
) {
  if (rule.frequency === 'daily') return true
  if (rule.frequency === 'weekly') {
    return rule.weekdays.includes(date.getDay())
  }
  return matchesMonthlyDay(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    rule.monthDays
  )
}

/**
 * Returns every scheduled local datetime strictly after `afterMs` and at or
 * before `upToMs`, capped to prevent runaway catch-up on large clock jumps.
 */
export function getDueOccurrences(
  rule: Pick<
    RecurringTransaction,
    'frequency' | 'time' | 'weekdays' | 'monthDays'
  >,
  afterMs: number,
  upToMs: number
): Date[] {
  if (!Number.isFinite(afterMs) || !Number.isFinite(upToMs)) return []
  if (upToMs <= afterMs) return []
  if (rule.frequency === 'weekly' && rule.weekdays.length === 0) return []
  if (rule.frequency === 'monthly' && rule.monthDays.length === 0) return []

  const { hour, minute } = parseTime(rule.time)
  const earliestMs = upToMs - MAX_CATCHUP_DAYS * 24 * 60 * 60 * 1000
  const startMs = Math.max(afterMs, earliestMs)

  const cursor = new Date(startMs)
  cursor.setHours(0, 0, 0, 0)

  const endDate = new Date(upToMs)
  endDate.setHours(23, 59, 59, 999)

  const due: Date[] = []

  while (cursor.getTime() <= endDate.getTime()) {
    if (matchesScheduleDay(rule, cursor)) {
      const occurrence = buildLocalDateTime(
        cursor.getFullYear(),
        cursor.getMonth(),
        cursor.getDate(),
        hour,
        minute
      )
      const timeMs = occurrence.getTime()

      if (timeMs > afterMs && timeMs <= upToMs) {
        due.push(occurrence)
        if (due.length >= MAX_OCCURRENCES_PER_RUN) break
      }
    }

    cursor.setDate(cursor.getDate() + 1)
  }

  return due
}

/**
 * Computes the next scheduled occurrence after `nowMs` (or after `startAt` /
 * `lastTriggeredAt` when those are in the future). Returns null when paused or
 * invalid.
 */
export function getNextOccurrence(
  rule: Pick<
    RecurringTransaction,
    | 'frequency'
    | 'time'
    | 'weekdays'
    | 'monthDays'
    | 'active'
    | 'startAt'
    | 'lastTriggeredAt'
  >,
  nowMs = Date.now()
): Date | null {
  if (!rule.active) return null
  if (rule.frequency === 'weekly' && rule.weekdays.length === 0) return null
  if (rule.frequency === 'monthly' && rule.monthDays.length === 0) return null

  const baseline = Math.max(rule.lastTriggeredAt ?? rule.startAt, nowMs)
  const { hour, minute } = parseTime(rule.time)

  const cursor = new Date(baseline)
  cursor.setHours(0, 0, 0, 0)

  for (let offset = 0; offset < 400; offset += 1) {
    if (matchesScheduleDay(rule, cursor)) {
      const candidate = buildLocalDateTime(
        cursor.getFullYear(),
        cursor.getMonth(),
        cursor.getDate(),
        hour,
        minute
      )
      if (candidate.getTime() > baseline) {
        return candidate
      }
    }
    cursor.setDate(cursor.getDate() + 1)
  }

  return null
}

export function formatNextOccurrence(date: Date, intlLocale: string): string {
  return new Intl.DateTimeFormat(intlLocale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(date)
}

export function formatWeekdayShort(day: number, intlLocale: string): string {
  // 2024-01-07 is a Sunday.
  const ref = new Date(2024, 0, 7 + day)
  const label = new Intl.DateTimeFormat(intlLocale, {
    weekday: 'short'
  }).format(ref)
  return label.replace(/\.$/, '')
}

export function formatScheduleSummary(
  rule: Pick<
    RecurringTransaction,
    'frequency' | 'time' | 'weekdays' | 'monthDays'
  >,
  intlLocale: string,
  t: (key: TranslationKey, params?: Record<string, string | number>) => string
): string {
  const time = normalizeTime(rule.time)

  if (rule.frequency === 'daily') {
    return t('recurring.summaryDaily', { time })
  }

  if (rule.frequency === 'weekly') {
    const days = normalizeWeekdays(rule.weekdays)
      .map(day => formatWeekdayShort(day, intlLocale))
      .join(', ')
    return t('recurring.summaryWeekly', { days, time })
  }

  const days = normalizeMonthDays(rule.monthDays).join(', ')
  return t('recurring.summaryMonthly', { days, time })
}
