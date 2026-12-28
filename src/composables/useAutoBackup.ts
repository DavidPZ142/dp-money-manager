import { ref, watch } from 'vue'
import { useActiveView } from '@/composables/useActiveView'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
import { useUserProfile } from '@/composables/useUserProfile'
import {
  buildBackupFilename,
  createBackupPayload,
  serializeBackup
} from '@/utils/backup'
import { todayISO } from '@/utils/date'
import { downloadExport } from '@/utils/export'

const AUTO_BACKUP_STORAGE_KEY = 'mm.autoBackup.v1'
const CHECK_INTERVAL_MS = 30_000
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

interface AutoBackupState {
  enabled: boolean
  lastRunDate: string | null
}

function canUseStorage() {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  )
}

function loadState(): AutoBackupState {
  if (!canUseStorage()) {
    return { enabled: false, lastRunDate: null }
  }

  try {
    const raw = window.localStorage.getItem(AUTO_BACKUP_STORAGE_KEY)
    if (!raw) return { enabled: false, lastRunDate: null }

    const parsed = JSON.parse(raw) as Partial<AutoBackupState>
    const enabled = parsed.enabled === true
    const lastRunDate =
      typeof parsed.lastRunDate === 'string' &&
      ISO_DATE_PATTERN.test(parsed.lastRunDate)
        ? parsed.lastRunDate
        : null

    return { enabled, lastRunDate }
  } catch {
    return { enabled: false, lastRunDate: null }
  }
}

function saveState(state: AutoBackupState) {
  if (!canUseStorage()) return

  try {
    window.localStorage.setItem(AUTO_BACKUP_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage write errors (quota/private mode).
  }
}

const initialState = loadState()
const autoBackupEnabled = ref(initialState.enabled)
const lastAutoBackupDate = ref<string | null>(initialState.lastRunDate)

let schedulerStarted = false
let schedulerTimer: number | null = null
let isRunning = false

watch([autoBackupEnabled, lastAutoBackupDate], ([enabled, lastRunDate]) => {
  saveState({ enabled, lastRunDate })
})

export function useAutoBackup() {
  const { profile, hasProfile } = useUserProfile()
  const { activeView } = useActiveView()
  const { accounts, currentAccountId, categories, transactionsByAccount } =
    useMoneyManager()
  const { recurringTransactions } = useRecurringTransactions()

  function setAutoBackupEnabled(enabled: boolean) {
    autoBackupEnabled.value = enabled
    if (enabled && !lastAutoBackupDate.value) {
      // Wait until the next 00:00 rollover instead of downloading immediately on enable.
      lastAutoBackupDate.value = todayISO()
    } else if (enabled && lastAutoBackupDate.value !== todayISO()) {
      lastAutoBackupDate.value = todayISO()
    }
  }

  function toggleAutoBackup() {
    setAutoBackupEnabled(!autoBackupEnabled.value)
  }

  async function runAutoBackupIfDue(forceDate?: string) {
    if (!autoBackupEnabled.value || !hasProfile.value || isRunning) {
      return false
    }

    const today = forceDate ?? todayISO()
    if (lastAutoBackupDate.value === today) {
      return false
    }

    isRunning = true
    // Mark today before awaiting so concurrent timers/events never duplicate the download.
    lastAutoBackupDate.value = today

    try {
      const serializedTransactions: Record<
        string,
        (typeof transactionsByAccount.value)[number]
      > = {}

      for (const [accountId, list] of Object.entries(
        transactionsByAccount.value
      )) {
        serializedTransactions[accountId] = list
      }

      const payload = createBackupPayload({
        profile: { ...profile.value },
        activeView: activeView.value,
        accounts: accounts.value,
        currentAccountId: currentAccountId.value,
        categories: categories.value,
        transactionsByAccount: serializedTransactions,
        recurringTransactions: recurringTransactions.value
      })

      const filename = buildBackupFilename(today)
      await downloadExport(serializeBackup(payload), filename, 'json')
      return true
    } catch {
      return false
    } finally {
      isRunning = false
    }
  }

  function startAutoBackupScheduler() {
    if (schedulerStarted) return
    schedulerStarted = true

    void runAutoBackupIfDue()

    if (typeof window === 'undefined') return

    schedulerTimer = window.setInterval(() => {
      void runAutoBackupIfDue()
    }, CHECK_INTERVAL_MS)

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        void runAutoBackupIfDue()
      }
    }

    document.addEventListener('visibilitychange', handleResume)
    window.addEventListener('focus', () => {
      void runAutoBackupIfDue()
    })

    void schedulerTimer
  }

  return {
    autoBackupEnabled,
    lastAutoBackupDate,
    setAutoBackupEnabled,
    toggleAutoBackup,
    runAutoBackupIfDue,
    startAutoBackupScheduler
  }
}
