import type { AppLocale } from '@/i18n/types'

export interface UserProfile {
  name: string
  icon: string
  showCents: boolean
  showSplashIntro: boolean
  language: AppLocale
}
