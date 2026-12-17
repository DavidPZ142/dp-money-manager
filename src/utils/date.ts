const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const MONTH_KEY_PATTERN = /^(\d{4})-(\d{2})$/

function pad(value: number) {
  return String(value).padStart(2, '0')
}

/**
 * Anchors a calendar day to UTC midnight.
 *
 * Reading the value back with UTC getters returns the exact day the user
 * picked, so the date never shifts across time zones or daylight saving time.
 */
export function calendarDayToEpoch(
  year: number,
  monthIndex: number,
  day: number
) {
  return Date.UTC(year, monthIndex, day)
}

export function todayISO() {
  const now = new Date()

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function todayEpoch() {
  const now = new Date()

  return calendarDayToEpoch(now.getFullYear(), now.getMonth(), now.getDate())
}

export function isoToEpoch(iso: string): number | null {
  const match = ISO_DATE_PATTERN.exec(iso)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  if (month < 1 || month > 12 || day < 1 || day > 31) return null

  const epoch = calendarDayToEpoch(year, month - 1, day)
  const date = new Date(epoch)

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return epoch
}

export function epochToISO(epoch: number) {
  const date = new Date(epoch)

  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate()
  )}`
}

export function normalizeEpochDay(epoch: number) {
  const date = new Date(epoch)

  return calendarDayToEpoch(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  )
}

export function monthKeyFromEpoch(epoch: number) {
  const date = new Date(epoch)

  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`
}

export function currentMonthKey() {
  const now = new Date()

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
}

export function shiftMonthKey(monthKey: string, delta: number) {
  const match = MONTH_KEY_PATTERN.exec(monthKey)
  if (!match) return monthKey

  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  const total = year * 12 + monthIndex + delta
  const shiftedYear = Math.floor(total / 12)
  const shiftedMonth = ((total % 12) + 12) % 12

  return `${shiftedYear}-${pad(shiftedMonth + 1)}`
}

export function monthKeyToEpoch(monthKey: string) {
  const match = MONTH_KEY_PATTERN.exec(monthKey)
  if (!match) return todayEpoch()

  return calendarDayToEpoch(Number(match[1]), Number(match[2]) - 1, 1)
}

/** First and last calendar day of a month key as YYYY-MM-DD strings. */
export function monthBoundsISO(monthKey: string) {
  const match = MONTH_KEY_PATTERN.exec(monthKey)
  const now = new Date()
  const year = match ? Number(match[1]) : now.getFullYear()
  const monthIndex = match ? Number(match[2]) - 1 : now.getMonth()
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()
  const month = pad(monthIndex + 1)

  return {
    start: `${year}-${month}-01`,
    end: `${year}-${month}-${pad(lastDay)}`
  }
}

export function isValidCalendarEpoch(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= 0
  )
}
