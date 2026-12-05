'use client'

import { formatPeruDateTime } from '@/lib/format'
import { useI18n } from '@/lib/i18n'
import type { ChatSource } from '@/types/domain'

export function SourcesList({ sources }: { sources: ChatSource[] }) {
  const { content } = useI18n()
  if (sources.length === 0) return null
  return (
    <div className="mt-2">
      <p className="label-meta mb-1">{content.assistant.sources.title}</p>
      <ul className="space-y-1 text-xs text-muted">
        {sources.map((s, i) => (
          <li key={`${s.valid_time}-${i}`}>
            {s.peak_id ?? s.district_id ?? '—'} · {formatPeruDateTime(s.valid_time)}
          </li>
        ))}
      </ul>
    </div>
  )
}
