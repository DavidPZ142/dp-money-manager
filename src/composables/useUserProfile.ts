import { computed, ref, watch } from 'vue'
import {
  DEFAULT_PROFILE_ICON,
  isValidProfileIcon
} from '@/constants/profileIcons'
import {
  DEFAULT_LOCALE,
  detectDeviceLocale,
  isValidLocale,
  type AppLocale
} from '@/i18n/types'
import type { UserProfile } from '@/types/profile'

const PROFILE_STORAGE_KEY = 'mm.profile.v1'
export const PROFILE_NAME_MAX_LENGTH = 32

export type ProfileDialogMode = 'onboarding' | 'edit'
export type ProfileDialogSection = 'backup' | null

function normalizeName(value: unknown) {
  return typeof value === 'string'
    ? value.trim().replace(/\s+/g, ' ').slice(0, PROFILE_NAME_MAX_LENGTH)
    : ''
}

function emptyProfile(): UserProfile {
  return {
    name: '',
    icon: DEFAULT_PROFILE_ICON,
    showCents: false,
    showSplashIntro: true,
    language: detectDeviceLocale()
  }
}

function canUseStorage() {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  )
}

function loadStoredProfile(): UserProfile {
  if (!canUseStorage()) return emptyProfile()

  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return emptyProfile()

    const parsed = JSON.parse(raw) as Partial<UserProfile> | null
    return {
      name: normalizeName(parsed?.name),
      icon: isValidProfileIcon(parsed?.icon)
        ? parsed.icon
        : DEFAULT_PROFILE_ICON,
      showCents: parsed?.showCents === true,
      showSplashIntro: parsed?.showSplashIntro !== false,
      language: isValidLocale(parsed?.language)
        ? parsed.language
        : DEFAULT_LOCALE
    }
  } catch {
    return emptyProfile()
  }
}

function saveStoredProfile(profile: UserProfile) {
  if (!canUseStorage()) return

  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
  } catch {
    // Storage failures keep the app usable with in-memory state.
  }
}

function syncDocumentLanguage(locale: AppLocale) {
  if (typeof document === 'undefined') return
  document.documentElement.lang = locale
}

const profile = ref<UserProfile>(loadStoredProfile())
syncDocumentLanguage(profile.value.language)

const hasProfile = computed(() => profile.value.name.length > 0)
const profileDialogMode = ref<ProfileDialogMode>(
  hasProfile.value ? 'edit' : 'onboarding'
)
const profileDialogSection = ref<ProfileDialogSection>(null)
const isProfileDialogOpen = ref(!hasProfile.value)

watch(
  profile,
  value => {
    saveStoredProfile(value)
    syncDocumentLanguage(value.language)
  },
  { deep: true }
)

// Keep the onboarding dialog open whenever the stored profile is empty.
watch(hasProfile, value => {
  if (value) return

  profileDialogMode.value = 'onboarding'
  isProfileDialogOpen.value = true
})

export function useUserProfile() {
  function setProfileName(value: string) {
    const name = normalizeName(value)
    if (!name) return false

    profile.value = { ...profile.value, name }
    return true
  }

  function setProfileIcon(value: string) {
    const icon = isValidProfileIcon(value) ? value : DEFAULT_PROFILE_ICON
    profile.value = { ...profile.value, icon }
  }

  function setShowCents(value: boolean) {
    profile.value = { ...profile.value, showCents: Boolean(value) }
  }

  function setShowSplashIntro(value: boolean) {
    profile.value = { ...profile.value, showSplashIntro: Boolean(value) }
  }

  function setLanguage(value: AppLocale) {
    const language = isValidLocale(value) ? value : DEFAULT_LOCALE
    profile.value = { ...profile.value, language }
  }

  function replaceProfile(next: Partial<UserProfile>) {
    const normalizedName = normalizeName(next.name)
    profile.value = {
      name: normalizedName || profile.value.name,
      icon: isValidProfileIcon(next.icon) ? next.icon : DEFAULT_PROFILE_ICON,
      showCents: next.showCents === true,
      showSplashIntro:
        typeof next.showSplashIntro === 'boolean'
          ? next.showSplashIntro
          : profile.value.showSplashIntro,
      language: isValidLocale(next.language)
        ? next.language
        : profile.value.language
    }
  }

  function openProfileDialog() {
    profileDialogMode.value = hasProfile.value ? 'edit' : 'onboarding'
    profileDialogSection.value = null
    isProfileDialogOpen.value = true
  }

  function openProfileBackupSection() {
    profileDialogMode.value = hasProfile.value ? 'edit' : 'onboarding'
    profileDialogSection.value = hasProfile.value ? 'backup' : null
    isProfileDialogOpen.value = true
  }

  function clearProfileDialogSection() {
    profileDialogSection.value = null
  }

  function closeProfileDialog() {
    // Onboarding cannot be dismissed until a name is saved.
    if (!hasProfile.value) return

    profileDialogSection.value = null
    isProfileDialogOpen.value = false
  }

  return {
    profile,
    profileName: computed(() => profile.value.name),
    profileIcon: computed(() => profile.value.icon),
    showCents: computed(() => profile.value.showCents),
    showSplashIntro: computed(() => profile.value.showSplashIntro),
    language: computed(() => profile.value.language),
    hasProfile,
    profileDialogMode,
    profileDialogSection,
    isProfileDialogOpen,
    setProfileName,
    setProfileIcon,
    setShowCents,
    setShowSplashIntro,
    setLanguage,
    replaceProfile,
    openProfileDialog,
    openProfileBackupSection,
    clearProfileDialogSection,
    closeProfileDialog
  }
}
