import { en, type Messages } from './en'
import { es } from './es'
import type { AppLocale } from './types'

export * from './types'
export type { Messages }

export const MESSAGES: Record<AppLocale, Messages> = {
  en,
  es
}

export function interpolate(
  template: string,
  params?: Record<string, string | number>
) {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key]
    return value === undefined ? match : String(value)
  })
}
