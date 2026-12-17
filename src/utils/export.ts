import type { Account, Transaction } from '@/types/transaction'
import type { ExportFormat, ExportRow, ExportScope } from '@/types/export'
import { epochToISO, isoToEpoch } from '@/utils/date'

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
  toISO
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
    return {
      account: account.name,
      title: transaction.title,
      amount: Math.round(transaction.amount * 100) / 100,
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
export function toCsv(rows: ExportRow[]) {
  const lines = [CSV_HEADER.join(',')]

  for (const row of rows) {
    lines.push(
      [
        escapeCsvValue(row.account),
        escapeCsvValue(row.title),
        row.amount.toFixed(2),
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

/**
 * Saves the file through the native Android plugin when available, then tries
 * the Web Share sheet, and finally falls back to a Blob/anchor download for
 * regular browsers. The Android WebView cannot download blob: URLs directly.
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
  const exportSaver = isNative ? capacitor?.Plugins?.ExportSaver : undefined

  if (exportSaver) {
    try {
      await exportSaver.save({
        filename,
        mimeType: mime.split(';')[0],
        base64: encodeBase64(content)
      })
      return
    } catch {
      // Fall through to the share sheet or browser download below.
    }
  }

  const blob = new Blob([content], { type: mime })
  const file = new File([blob], filename, { type: mime })

  if (
    isNative &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({ files: [file], title: filename })
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }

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
}
