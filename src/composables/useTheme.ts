import { computed, ref, watch } from 'vue'
import { Dark } from 'quasar'

export type AppTheme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'mm.theme.v1'

function isValidTheme(value: unknown): value is AppTheme {
  return value === 'light' || value === 'dark'
}

function canUseStorage() {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  )
}

function detectSystemTheme(): AppTheme {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark'
  }

  return 'light'
}

function loadStoredTheme(): AppTheme {
  if (!canUseStorage()) return detectSystemTheme()

  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY)
    return isValidTheme(raw) ? raw : detectSystemTheme()
  } catch {
    return detectSystemTheme()
  }
}

function saveStoredTheme(value: AppTheme) {
  if (!canUseStorage()) return

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, value)
  } catch {
    // Storage failures keep the app usable with in-memory state.
  }
}

function applyTheme(value: AppTheme) {
  const isDarkMode = value === 'dark'
  Dark.set(isDarkMode)

  if (typeof document !== 'undefined') {
    document.documentElement.style.colorScheme = value
    document.documentElement.setAttribute('data-theme', value)
  }
}

const theme = ref<AppTheme>(loadStoredTheme())
applyTheme(theme.value)

watch(theme, value => {
  saveStoredTheme(value)
  applyTheme(value)
})

export function useTheme() {
  // Re-sync after Quasar's Dark plugin installs (its install resets body class
  // to `$q.config.dark ?? false`, overwriting module-level Dark.set calls).
  applyTheme(theme.value)

  const isDark = computed(() => theme.value === 'dark')

  function setTheme(next: AppTheme) {
    if (!isValidTheme(next)) return
    theme.value = next
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  return {
    theme,
    isDark,
    setTheme,
    toggleTheme
  }
}
