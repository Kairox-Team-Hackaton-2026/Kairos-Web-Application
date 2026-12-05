'use client'

import { useI18n } from '@/lib/i18n'

export function Disclaimer() {
  const { content } = useI18n()
  return (
    <p className="label-meta px-1 text-center text-[9px] leading-relaxed text-muted">
      {content.shell.disclaimer}
    </p>
  )
}
