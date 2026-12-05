'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import {
  contents,
  DEFAULT_LOCALE,
  formatMessage,
  isLocale,
  type AppContent,
} from '@/data/locales'
import { LOCALE_STORAGE_KEY } from '@/lib/constants'
import type { Locale } from '@/types/i18n'

type I18nValue = {
  locale: Locale
  content: AppContent
  setLocale: (locale: Locale) => void
  t: typeof formatMessage
}

export const I18nContext = createContext<I18nValue>({
  locale: DEFAULT_LOCALE,
  content: contents[DEFAULT_LOCALE],
  setLocale: () => {},
  t: formatMessage,
})

const localeListeners = new Set<() => void>()
let sessionLocale: Locale | null = null

function readLocale(): Locale {
  if (sessionLocale !== null) return sessionLocale
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch {
    // El navegador puede deshabilitar el almacenamiento.
  }
  return DEFAULT_LOCALE
}

function getServerLocale(): Locale {
  return DEFAULT_LOCALE
}

function subscribeLocale(listener: () => void): () => void {
  localeListeners.add(listener)
  function onStorage(event: StorageEvent) {
    if (event.key === LOCALE_STORAGE_KEY || event.key === null) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    localeListeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function setLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    sessionLocale = null
  } catch {
    sessionLocale = locale
  }
  // El evento storage del navegador solo se emite en las otras pestañas.
  for (const listener of localeListeners) listener()
}

function setMeta(selector: string, value: string) {
  document.querySelector(selector)?.setAttribute('content', value)
}

function applyDocumentMeta({ meta }: AppContent) {
  document.documentElement.lang = meta.lang
  document.title = meta.title
  setMeta('meta[name="description"]', meta.description)
  setMeta('meta[property="og:title"]', meta.title)
  setMeta('meta[property="og:description"]', meta.description)
  setMeta('meta[property="og:locale"]', meta.ogLocale)
  setMeta('meta[name="twitter:title"]', meta.title)
  setMeta('meta[name="twitter:description"]', meta.description)
}

export function I18nProvider({ children }: { children: ReactNode }) {
  // El HTML inicial y la hidratación usan español; luego se lee la preferencia del navegador.
  const locale = useSyncExternalStore(subscribeLocale, readLocale, getServerLocale)
  const content = contents[locale]

  useEffect(() => {
    applyDocumentMeta(content)
  }, [content])

  const value = useMemo(
    () => ({ locale, content, setLocale, t: formatMessage }),
    [locale, content],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  return useContext(I18nContext)
}
