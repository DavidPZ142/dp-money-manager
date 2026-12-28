import type { DashboardView } from '@/types/charts'
import type { UserProfile } from '@/types/profile'
import type { RecurringTransaction } from '@/types/recurring'
import type { Account, Category, Transaction } from '@/types/transaction'

export const BACKUP_FORMAT_ID = 'money-manager-backup' as const
export const BACKUP_SCHEMA_VERSION = 1

export interface MoneyManagerBackupData {
  profile: UserProfile
  activeView: DashboardView
  accounts: Account[]
  currentAccountId: number
  categories: Category[]
  transactionsByAccount: Record<string, Transaction[]>
  recurringTransactions?: RecurringTransaction[]
}

export interface MoneyManagerBackup {
  format: typeof BACKUP_FORMAT_ID
  version: number
  exportedAt: string
  data: MoneyManagerBackupData
}

export interface BackupSummary {
  profileName: string
  accountCount: number
  categoryCount: number
  transactionCount: number
  exportedAt: string | null
  version: number
}

export type BackupParseResult =
  | { ok: true; backup: MoneyManagerBackup; summary: BackupSummary }
  | { ok: false; error: string }
