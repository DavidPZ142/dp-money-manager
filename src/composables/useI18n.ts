import { computed } from 'vue'
import {
  LOCALE_OPTIONS,
  MESSAGES,
  getIntlLocale,
  interpolate,
  type AppLocale,
  type Messages
} from '@/i18n'
import { useUserProfile } from '@/composables/useUserProfile'

type NestedKeyOf<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${NestedKeyOf<T[K]>}`
}[keyof T & string]

export type TranslationKey = NestedKeyOf<Messages>

function lookupMessage(messages: Messages, key: string): string {
  const parts = key.split('.')
  let current: unknown = messages

  for (const part of parts) {
    if (typeof current !== 'object' || current === null || !(part in current)) {
      return key
    }
    current = (current as Record<string, unknown>)[part]
  }

  return typeof current === 'string' ? current : key
}

export function useI18n() {
  const { language, setLanguage } = useUserProfile()

  const locale = computed<AppLocale>(() => language.value)
  const intlLocale = computed(() => getIntlLocale(locale.value))
  const messages = computed<Messages>(() => MESSAGES[locale.value])

  function t(
    key: TranslationKey,
    params?: Record<string, string | number>
  ): string {
    return interpolate(lookupMessage(messages.value, key), params)
  }

  function profileIconLabel(id: string, fallback: string): string {
    const labels = messages.value.profileIcons as Record<string, string>
    return labels[id] ?? fallback
  }

  function categoryIconLabel(id: string, fallback: string): string {
    const labels = messages.value.categoryIcons as Record<string, string>
    return labels[id] ?? fallback
  }

  function setLocale(next: AppLocale) {
    setLanguage(next)
  }

  return {
    locale,
    intlLocale,
    messages,
    localeOptions: LOCALE_OPTIONS,
    t,
    profileIconLabel,
    categoryIconLabel,
    setLocale
  }
}
