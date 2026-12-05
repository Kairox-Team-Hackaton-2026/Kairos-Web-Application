'use client'

import { DATA_MODE } from '@/lib/constants'
import { useI18n } from '@/lib/i18n'
import { Badge } from '@/components/ui/Badge'

export function ModeBadge() {
  const { content } = useI18n()
  if (DATA_MODE !== 'mock') return null
  return (
    <Badge tone="glacier" className="pointer-events-none text-[10px]">
      {content.shell.mockBadge}
    </Badge>
  )
}
