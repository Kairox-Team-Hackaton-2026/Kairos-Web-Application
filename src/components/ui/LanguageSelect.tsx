'use client'

import { Icon } from './Icon'
import { languageOptions } from '@/data/locales'
import { cn } from '@/lib/cn'
import { useI18n } from '@/lib/i18n'
import type { Locale } from '@/types/i18n'
import { Select, type SelectOption } from './Select'

const options: readonly SelectOption<Locale>[] = languageOptions.map(
  ({ code, label }) => ({ value: code, label, lang: code }),
)

export type LanguageSelectProps = { className?: string }

export function LanguageSelect({ className }: LanguageSelectProps) {
  const { locale, setLocale, content } = useI18n()

  return (
    <Select<Locale>
      className={cn('min-w-32', className)}
      aria-label={content.ui.changeLanguage}
      value={locale}
      onChange={setLocale}
      options={options}
      leading={<Icon name="globe2" className="size-4"  />}
      align="end"
    />
  )
}
