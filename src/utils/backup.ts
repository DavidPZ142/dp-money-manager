import { MESSAGES, interpolate } from '@/i18n'
import { DEFAULT_LOCALE, isValidLocale } from '@/i18n/types'
import { useUserProfile } from '@/composables/useUserProfile'
import {
  BACKUP_FORMAT_ID,
  BACKUP_SCHEMA_VERSION,
  type BackupParseResult,
  type MoneyManagerBackup,
  type MoneyManagerBackupData
} from '@/types/backup'
import type { DashboardView } from '@/types/charts'
import type { Transaction } from '@/types/transaction'
import { todayISO } from '@/utils/date'

const { language } = useUserProfile()

function backupErrors() {
  return MESSAGES[language.value].backupErrors
}

const VALID_VIEWS: DashboardView[] = [
  'activity',
  'categories',
  'daily',
  'trend'
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isDashboardView(value: unknown): value is DashboardView {
  return typeof value === 'string' && (VALID_VIEWS as string[]).includes(value)
}

/** Builds a backup filename such as money_manager_backup_2026-12-28.json. */
export function buildBackupFilename(dateISO = todayISO()) {
  return `money_manager_backup_${dateISO}.json`
}

/** Serializes the full application state into a versioned JSON backup. */
export function createBackupPayload(
  data: MoneyManagerBackupData
): MoneyManagerBackup {
  const transactionsByAccount: Record<string, Transaction[]> = {}

  for (const [accountId, list] of Object.entries(data.transactionsByAccount)) {
    transactionsByAccount[accountId] = list.map(item => ({ ...item }))
  }

  return {
    format: BACKUP_FORMAT_ID,
    version: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      profile: { ...data.profile },
      activeView: data.activeView,
      accounts: data.accounts.map(account => ({ ...account })),
      currentAccountId: data.currentAccountId,
      categories: data.categories.map(category => ({ ...category })),
      transactionsByAccount,
      recurringTransactions: (data.recurringTransactions ?? []).map(item => ({
        ...item,
        weekdays: [...(item.weekdays ?? [])],
        monthDays: [...(item.monthDays ?? [])]
      }))
    }
  }
}

export function serializeBackup(backup: MoneyManagerBackup) {
  return `${JSON.stringify(backup, null, 2)}\n`
}

function countTransactions(raw: unknown) {
  if (!isRecord(raw)) return 0

  let total = 0
  for (const list of Object.values(raw)) {
    if (Array.isArray(list)) total += list.length
  }

  return total
}

/**
 * Validates raw JSON text against the Money Manager backup envelope.
 * Detailed field normalization is performed by the owning composables when
 * the user confirms the restore.
 */
export function parseBackupJson(rawText: string): BackupParseResult {
  const errors = backupErrors()
  let parsed: unknown

  try {
    parsed = JSON.parse(rawText)
  } catch {
    return {
      ok: false,
      error: errors.invalidJson
    }
  }

  if (!isRecord(parsed)) {
    return {
      ok: false,
      error: errors.notObject
    }
  }

  if (parsed.format !== BACKUP_FORMAT_ID) {
    return {
      ok: false,
      error: errors.wrongFormat
    }
  }

  const version = Number(parsed.version)
  if (!Number.isInteger(version) || version <= 0) {
    return {
      ok: false,
      error: errors.invalidVersion
    }
  }

  if (version > BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      error: interpolate(errors.newerVersion, {
        version,
        supported: BACKUP_SCHEMA_VERSION
      })
    }
  }

  if (!isRecord(parsed.data)) {
    return {
      ok: false,
      error: errors.missingData
    }
  }

  const data = parsed.data

  if (!isRecord(data.profile)) {
    return {
      ok: false,
      error: errors.missingProfile
    }
  }

  if (!Array.isArray(data.accounts)) {
    return {
      ok: false,
      error: errors.missingAccounts
    }
  }

  if (!Array.isArray(data.categories)) {
    return {
      ok: false,
      error: errors.missingCategories
    }
  }

  if (!isRecord(data.transactionsByAccount)) {
    return {
      ok: false,
      error: errors.missingTransactions
    }
  }

  const profileName =
    typeof data.profile.name === 'string' ? data.profile.name.trim() : ''
  const exportedAt =
    typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null

  const normalizedData: MoneyManagerBackupData = {
    profile: {
      name: profileName,
      icon: typeof data.profile.icon === 'string' ? data.profile.icon : 'cool',
      showCents: data.profile.showCents === true,
      showSplashIntro: data.profile.showSplashIntro !== false,
      language: isValidLocale(data.profile.language)
        ? data.profile.language
        : DEFAULT_LOCALE
    },
    activeView: isDashboardView(data.activeView) ? data.activeView : 'activity',
    accounts: data.accounts as MoneyManagerBackupData['accounts'],
    currentAccountId: Number(data.currentAccountId),
    categories: data.categories as MoneyManagerBackupData['categories'],
    transactionsByAccount:
      data.transactionsByAccount as MoneyManagerBackupData['transactionsByAccount'],
    recurringTransactions: Array.isArray(data.recurringTransactions)
      ? (data.recurringTransactions as MoneyManagerBackupData['recurringTransactions'])
      : []
  }

  const backup: MoneyManagerBackup = {
    format: BACKUP_FORMAT_ID,
    version,
    exportedAt: exportedAt ?? new Date().toISOString(),
    data: normalizedData
  }

  return {
    ok: true,
    backup,
    summary: {
      profileName: profileName || 'Personal',
      accountCount: data.accounts.length,
      categoryCount: data.categories.length,
      transactionCount: countTransactions(data.transactionsByAccount),
      exportedAt,
      version
    }
  }
}
