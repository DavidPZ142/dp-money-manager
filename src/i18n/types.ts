export type AppLocale = 'en' | 'es'

export const SUPPORTED_LOCALES: readonly AppLocale[] = ['en', 'es']
export const DEFAULT_LOCALE: AppLocale = 'en'

export interface LocaleOption {
  id: AppLocale
  label: string
  nativeLabel: string
  intl: string
}

export const LOCALE_OPTIONS: readonly LocaleOption[] = [
  { id: 'en', label: 'English', nativeLabel: 'English', intl: 'en-US' },
  { id: 'es', label: 'Spanish', nativeLabel: 'Español', intl: 'es-ES' }
]

export function isValidLocale(value: unknown): value is AppLocale {
  return value === 'en' || value === 'es'
}

export function detectDeviceLocale(): AppLocale {
  if (typeof navigator === 'undefined') return DEFAULT_LOCALE
  const lang = (navigator.language || '').toLowerCase()
  return lang.startsWith('es') ? 'es' : DEFAULT_LOCALE
}

export function getIntlLocale(locale: AppLocale): string {
  return locale === 'es' ? 'es-ES' : 'en-US'
}
