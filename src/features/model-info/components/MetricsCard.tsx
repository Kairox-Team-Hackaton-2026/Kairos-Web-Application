'use client'

import { useQuery } from '@tanstack/react-query'
import { metrics as publishedMetrics } from '@/data/model-info'
import { getDataSource } from '@/lib/data-source'
import { useI18n } from '@/lib/i18n'
import { Panel } from '@/components/ui/Panel'

export function MetricsCard() {
  const { content } = useI18n()
  const { metrics } = content.model
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => getDataSource().getHealth(),
  })
  const displayMetric = (value: string) => (value === 'PENDIENTE' ? metrics.pending : value)

  return (
    <Panel title={metrics.title}>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white/5 p-3">
          <dt className="label-meta">{metrics.modelScore}</dt>
          <dd className="mt-1 font-display text-2xl">
            {displayMetric(publishedMetrics.modelScore)}
          </dd>
        </div>
        <div className="rounded-xl bg-white/5 p-3">
          <dt className="label-meta">{metrics.baselineScore}</dt>
          <dd className="mt-1 font-display text-2xl">
            {displayMetric(publishedMetrics.baselineScore)}
          </dd>
        </div>
        <div className="rounded-xl bg-white/5 p-3">
          <dt className="label-meta">{metrics.inferenceTime}</dt>
          <dd className="mt-1 font-display text-2xl">
            {displayMetric(publishedMetrics.inferenceMs)}
          </dd>
        </div>
        <div className="rounded-xl bg-white/5 p-3">
          <dt className="label-meta">{metrics.modelVersion}</dt>
          <dd className="mt-1 font-display text-lg">
            {health.data?.model_version ?? metrics.pending}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted">{metrics.note}</p>
    </Panel>
  )
}
