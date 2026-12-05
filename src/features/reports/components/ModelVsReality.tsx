'use client'

import { useQuery } from '@tanstack/react-query'
import { getDataSource } from '@/lib/data-source'
import { formatNumber, formatTemp } from '@/lib/format'
import { useI18n } from '@/lib/i18n'
import { Panel } from '@/components/ui/Panel'

export function ModelVsReality() {
  const { content } = useI18n()
  const reportsQ = useQuery({
    queryKey: ['field-reports', 'all'],
    queryFn: () => getDataSource().getFieldReports(),
  })
  const runQ = useQuery({
    queryKey: ['latest-run'],
    queryFn: () => getDataSource().getLatestRun(),
  })

  const rows = useQuery({
    queryKey: ['model-vs', reportsQ.data?.length, runQ.data?.id],
    enabled: Boolean(reportsQ.data && runQ.data),
    queryFn: async () => {
      const run = runQ.data!
      const out: {
        id: string
        observed: number
        model: number | null
        diff: number | null
      }[] = []
      for (const r of reportsQ.data!.slice(0, 8)) {
        const fcs = await getDataSource().getPeakForecasts(r.peak_id, run.id)
        const match = fcs.find(
          (f) =>
            Math.abs(
              new Date(f.valid_time).getTime() - new Date(r.observed_at).getTime(),
            ) <
            45 * 60 * 1000,
        )
        out.push({
          id: r.id,
          observed: r.temp_c,
          model: match?.temp_c ?? null,
          diff: match != null ? Number((r.temp_c - match.temp_c).toFixed(1)) : null,
        })
      }
      return out
    },
  })

  return (
    <Panel title={content.field.comparison.title}>
      <p className="mb-2 text-xs text-muted">
        {content.field.history.reportCount.replace(
          '{count}',
          String(reportsQ.data?.length ?? 0),
        )}
      </p>
      <ul className="space-y-2 text-sm">
        {(rows.data ?? []).map((r) => (
          <li
            key={r.id}
            className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2"
          >
            <span>{formatTemp(r.observed)}</span>
            <span className="text-muted">
              {r.model == null
                ? content.field.comparison.noForecast
                : `${formatTemp(r.model)} (${content.field.comparison.difference} ${formatNumber(r.diff ?? 0, 1)})`}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
