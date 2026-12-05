'use client'

import { useQuery } from '@tanstack/react-query'
import { getDataSource } from '@/lib/data-source'
import { formatPeruDateTime, formatTemp, formatWind } from '@/lib/format'
import { useI18n } from '@/lib/i18n'
import { Panel } from '@/components/ui/Panel'
import { EmptyState } from '@/components/ui/EmptyState'

export function ReportHistory({ peakId }: { peakId?: string }) {
  const { content, t } = useI18n()
  const { data = [] } = useQuery({
    queryKey: ['field-reports', peakId ?? 'all'],
    queryFn: () => getDataSource().getFieldReports(peakId),
  })
  const peaksQ = useQuery({
    queryKey: ['peaks'],
    queryFn: () => getDataSource().getPeaks(),
  })
  const nameById = new Map((peaksQ.data ?? []).map((p) => [p.id, p.name]))

  return (
    <Panel title={content.field.history.title}>
      <p className="mb-2 text-xs text-muted">
        {t(content.field.history.reportCount, { count: data.length })}
      </p>
      {data.length === 0 ? (
        <EmptyState title={content.field.history.empty} />
      ) : (
        <ul className="space-y-2">
          {data.map((r) => (
            <li
              key={r.id}
              className="rounded-xl border border-panel-border bg-white/5 p-3 text-sm"
            >
              <p className="font-medium">{nameById.get(r.peak_id) ?? r.peak_id}</p>
              <p className="label-meta mt-0.5">{formatPeruDateTime(r.observed_at)}</p>
              <p className="mt-1 text-muted">
                {formatTemp(r.temp_c)} · {formatWind(r.wind_ms)}
              </p>
              {r.notes ? <p className="mt-1 text-xs">{r.notes}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
