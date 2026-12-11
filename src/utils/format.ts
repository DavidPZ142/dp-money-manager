const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: 'short'
})

function toISODate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function formatCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0
  const sign = safeValue < 0 ? '-' : ''

  return `${sign}$${amountFormatter.format(Math.abs(safeValue))}`
}

export function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return shortDateFormatter.format(date).replace('.', '')
}

export function todayISO() {
  return toISODate(new Date())
}

export function isoDaysAgo(days: number) {
  const date = new Date()

  date.setDate(date.getDate() - days)

  return toISODate(date)
}
