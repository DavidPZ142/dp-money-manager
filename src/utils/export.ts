import { MESSAGES, interpolate } from '@/i18n'
import { useUserProfile } from '@/composables/useUserProfile'
import type { Account, Transaction } from '@/types/transaction'
import type { ExportFormat, ExportRow, ExportScope } from '@/types/export'
import { epochToISO, isoToEpoch } from '@/utils/date'

const { language } = useUserProfile()

function exportErrors() {
  return MESSAGES[language.value].exportErrors
}

interface ScopeInput {
  accounts: Account[]
  currentAccountId: number
  getAccountTransactions: (id: number) => Transaction[]
  scope: ExportScope
}

interface CollectRowsInput extends ScopeInput {
  getCategoryName: (id: number) => string
  fromISO: string
  toISO: string
  showCents?: boolean
}

const MIME_TYPES: Record<ExportFormat, string> = {
  csv: 'text/csv;charset=utf-8',
  json: 'application/json;charset=utf-8'
}

const CSV_HEADER = ['account', 'title', 'amount', 'type', 'category', 'date']

/**
 * Returns every transaction of the selected scope together with its account.
 * The range filter is applied later by collectExportRows.
 */
export function collectScopeTransactions({
  accounts,
  currentAccountId,
  getAccountTransactions,
  scope
}: ScopeInput) {
  const targetAccounts =
    scope === 'all'
      ? accounts
      : accounts.filter(account => account.id === currentAccountId)

  const entries: Array<{ account: Account; transaction: Transaction }> = []

  for (const account of targetAccounts) {
    for (const transaction of getAccountTransactions(account.id)) {
      entries.push({ account, transaction })
    }
  }

  return entries
}

/** Builds the flat, chronological rows shared by the CSV and JSON writers. */
export function collectExportRows({
  accounts,
  currentAccountId,
  getAccountTransactions,
  getCategoryName,
  scope,
  fromISO,
  toISO,
  showCents = true
}: CollectRowsInput): ExportRow[] {
  const fromEpoch = isoToEpoch(fromISO)
  const toEpoch = isoToEpoch(toISO)

  if (fromEpoch === null || toEpoch === null) return []

  const entries = collectScopeTransactions({
    accounts,
    currentAccountId,
    getAccountTransactions,
    scope
  }).filter(({ transaction }) => {
    return transaction.date >= fromEpoch && transaction.date <= toEpoch
  })

  entries.sort((a, b) => {
    return (
      a.transaction.date - b.transaction.date ||
      a.transaction.id - b.transaction.id
    )
  })

  return entries.map(({ account, transaction }) => {
    const amount = showCents
      ? Math.round(transaction.amount * 100) / 100
      : Math.round(transaction.amount)

    return {
      account: account.name,
      title: transaction.title,
      amount,
      type: transaction.type,
      category: getCategoryName(transaction.categoryId),
      date: epochToISO(transaction.date)
    }
  })
}

function escapeCsvValue(value: string) {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

/**
 * RFC 4180 CSV with a UTF-8 BOM so Excel detects the encoding, and CRLF line
 * endings. Amounts stay plain numbers so spreadsheets parse them.
 */
export function toCsv(rows: ExportRow[], showCents = true) {
  const lines = [CSV_HEADER.join(',')]

  for (const row of rows) {
    const formattedAmount = showCents
      ? row.amount.toFixed(2)
      : String(Math.round(row.amount))

    lines.push(
      [
        escapeCsvValue(row.account),
        escapeCsvValue(row.title),
        formattedAmount,
        row.type,
        escapeCsvValue(row.category),
        row.date
      ].join(',')
    )
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`
}

export function toJson(rows: ExportRow[]) {
  return `${JSON.stringify(rows, null, 2)}\n`
}

function sanitizeFilenamePart(value: string) {
  const cleaned = value
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')

  return cleaned || 'account'
}

/** Example: Main_account_2026-12-01_2026-12-31.csv */
export function buildExportFilename(
  scope: ExportScope,
  accountName: string,
  fromISO: string,
  toISO: string,
  format: ExportFormat
) {
  const prefix =
    scope === 'all' ? 'all_accounts' : sanitizeFilenamePart(accountName)

  return `${prefix}_${fromISO}_${toISO}.${format}`
}

interface ExportSaverPlugin {
  save(options: {
    filename: string
    mimeType: string
    base64: string
  }): Promise<unknown>
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean
  getPlatform?: () => string
  Plugins?: {
    ExportSaver?: ExportSaverPlugin
  }
}

function encodeBase64(content: string) {
  const bytes = new TextEncoder().encode(content)
  let binary = ''

  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }

  return btoa(binary)
}

function describeError(error: unknown) {
  if (error instanceof Error) {
    const name = error.name && error.name !== 'Error' ? error.name : ''
    const message = error.message || name || exportErrors().unknown
    const base =
      name && !message.startsWith(name) ? `${name}: ${message}` : message
    const code = (error as Error & { code?: unknown }).code

    return typeof code === 'string' && code ? `${base} (${code})` : base
  }

  if (typeof error === 'string') return error

  if (error && typeof error === 'object') {
    const record = error as Record<string, unknown>
    const parts = ['message', 'errorMessage', 'code']
      .map(key => record[key])
      .filter(
        (value): value is string =>
          typeof value === 'string' && value.length > 0
      )

    if (parts.length > 0) return parts.join(' ')

    try {
      return JSON.stringify(error)
    } catch {
      return String(error)
    }
  }

  return String(error)
}

function isAbortError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: unknown }).name === 'AbortError'
  )
}

/**
 * Saves the file through the native Android plugin when available, then tries
 * the Web Share sheet, and finally falls back to a Blob/anchor download for
 * regular browsers. The Android WebView cannot download blob: URLs directly.
 * Throws a descriptive error when every available method fails.
 */
export async function downloadExport(
  content: string,
  filename: string,
  format: ExportFormat
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return

  const mime = MIME_TYPES[format]
  const capacitor = (window as Window & { Capacitor?: CapacitorGlobal })
    .Capacitor
  const isNative = capacitor?.isNativePlatform?.() === true

  if (isNative) {
    const errors = exportErrors()
    const failures: string[] = []
    const exportSaver = capacitor?.Plugins?.ExportSaver

    if (exportSaver) {
      try {
        await exportSaver.save({
          filename,
          mimeType: mime.split(';')[0],
          base64: encodeBase64(content)
        })
        return
      } catch (error) {
        failures.push(
          interpolate(errors.nativeSaveFailed, {
            reason: describeError(error)
          })
        )
      }
    } else {
      failures.push(errors.pluginUnavailable)
    }

    if (typeof navigator.canShare === 'function') {
      try {
        const file = new File([content], filename, { type: mime })

        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: filename })
            return
          } catch (error) {
            if (isAbortError(error)) return
            failures.push(
              interpolate(errors.shareFailed, {
                reason: describeError(error)
              })
            )
          }
        } else {
          failures.push(errors.shareNotAccepted)
        }
      } catch (error) {
        failures.push(
          interpolate(errors.sharePrepareFailed, {
            reason: describeError(error)
          })
        )
      }
    } else {
      failures.push(errors.shareUnavailable)
    }

    const platform = capacitor?.getPlatform?.() || 'native'
    throw new Error(
      interpolate(errors.exportFailedOnPlatform, {
        filename,
        platform,
        details: failures.join(' ')
      })
    )
  }

  try {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = filename
    anchor.rel = 'noopener'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()

    // Revoke on the next tick so the download can start.
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  } catch (error) {
    throw new Error(
      interpolate(exportErrors().downloadFailed, {
        filename,
        reason: describeError(error)
      })
    )
  }
}
