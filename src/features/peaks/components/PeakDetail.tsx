'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { getDataSource } from '@/lib/data-source'
import { useI18n } from '@/lib/i18n'
import { formatTemp, formatWind, formatRh } from '@/lib/format'
import { formatWindDir } from '@/lib/units'
import { RiskBadge } from './RiskBadge'
import { DeparturePlanner } from './DeparturePlanner'
import { HourlyChart } from './HourlyChart'
import { FadeIn } from '@/components/motion/FadeIn'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'

export function PeakDetail({ peakId }: { peakId: string }) {
  const { content } = useI18n()
  const peaksQ = useQuery({
    queryKey: ['peaks'],
    queryFn: () => getDataSource().getPeaks(),
  })
  const runQ = useQuery({
    queryKey: ['latest-run'],
    queryFn: () => getDataSource().getLatestRun(),
  })
  const fcQ = useQuery({
    queryKey: ['peak-forecasts', peakId, runQ.data?.id],
    queryFn: () => getDataSource().getPeakForecasts(peakId, runQ.data!.id),
    enabled: Boolean(runQ.data?.id),
  })

  const peak = peaksQ.data?.find((p) => p.id === peakId)
  const current = fcQ.data?.[0]

  if (peaksQ.isLoading || fcQ.isLoading) return <Skeleton className="h-64 w-full" />
  if (!peak) {
    return (
      <ErrorState
        title={content.ui.errorTitle}
        message={content.peaks.notFound}
        retryLabel={content.ui.retry}
        onRetry={() => peaksQ.refetch()}
      />
    )
  }

  return (
    <FadeIn className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-heading">
              {peak.name}
            </h1>
            <p className="label-meta mt-1">
              {peak.elevation_m} m · {peak.zone}
            </p>
            <p className="mt-1 text-xs text-muted">{content.peaks.coordinatesPending}</p>
            <p className="mt-2 text-xs text-muted">{content.peaks.elevationNote}</p>
          </div>
          {current ? (
            <RiskBadge level={current.risk_level} score={current.risk_score} />
          ) : null}
        </div>
        {current ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric label={content.ui.temperature} value={formatTemp(current.temp_c)} />
            <Metric
              label={content.ui.windChill}
              value={formatTemp(current.wind_chill_c)}
            />
            <Metric
              label={content.ui.wind}
              value={`${formatWind(current.wind_ms)} ${formatWindDir(current.wind_dir)}`}
            />
            <Metric label={content.ui.humidity} value={formatRh(current.rh)} />
          </div>
        ) : null}
        <Link
          href={`/app/asistente?peak=${peak.id}`}
          className="mt-4 inline-flex rounded-xl bg-accent px-3 py-2 text-xs font-medium text-accent-fg"
        >
          {content.peaks.askAssistant}
        </Link>
      </Card>

      {fcQ.data ? <DeparturePlanner forecasts={fcQ.data} /> : null}
      {fcQ.data ? (
        <Card>
          <p className="label-meta mb-2">{content.peaks.chart.title}</p>
          <HourlyChart forecasts={fcQ.data} />
        </Card>
      ) : null}
    </FadeIn>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/5 p-3">
      <p className="label-meta">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  )
}
