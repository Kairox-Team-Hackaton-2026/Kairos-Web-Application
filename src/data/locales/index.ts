import type { LanguageOption, Locale } from '@/types/i18n'
import { en } from './en'
import { es, type AppContent } from './es'
import { qu } from './qu'

export type { AppContent }
export type { LanguageOption, Locale } from '@/types/i18n'

export const DEFAULT_LOCALE: Locale = 'es'
export const contents: Record<Locale, AppContent> = { es, en, qu }

/** Cada opción se muestra en su propio idioma. */
export const languageOptions: readonly LanguageOption[] = [
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
  { code: 'qu', label: 'Runasimi' },
]

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && Object.hasOwn(contents, value)
}

/** Sustituye marcadores como {time}; los valores se deben formatear antes si corresponde. */
export function formatMessage(
  template: string,
  values?: Readonly<Record<string, string | number>>,
): string {
  if (!values) return template
  return template.replace(/\{(\w+)\}/g, (match: string, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  )
}
