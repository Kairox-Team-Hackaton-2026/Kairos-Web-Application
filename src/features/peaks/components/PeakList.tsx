'use client'

import { useMemo, useState } from 'react'
import { useQueries, useQuery } from '@tanstack/react-query'
import { getDataSource } from '@/lib/data-source'
import { useI18n } from '@/lib/i18n'
import { Tabs } from '@/components/ui/Tabs'
import { PeakCard } from './PeakCard'
import { FadeIn } from '@/components/motion/FadeIn'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'

type SortKey = 'name' | 'elevation' | 'risk'

export function PeakList() {
  const { content } = useI18n()
  const [sort, setSort] = useState<SortKey>('risk')
  const peaksQ = useQuery({
    queryKey: ['peaks'],
    queryFn: () => getDataSource().getPeaks(),
  })
  const runQ = useQuery({
    queryKey: ['latest-run'],
    queryFn: () => getDataSource().getLatestRun(),
  })

  const forecastQueries = useQueries({
    queries: (peaksQ.data ?? []).map((p) => ({
      queryKey: ['peak-forecasts', p.id, runQ.data?.id],
      queryFn: () => getDataSource().getPeakForecasts(p.id, runQ.data!.id),
      enabled: Boolean(runQ.data?.id),
    })),
  })

  const sorted = useMemo(() => {
    const peaks = [...(peaksQ.data ?? [])]
    const firstByPeak = new Map(
      peaks.map((p, i) => [p.id, forecastQueries[i]?.data?.[0]]),
    )
    peaks.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'elevation') return b.elevation_m - a.elevation_m
      const ra = firstByPeak.get(a.id)?.risk_score ?? 0
      const rb = firstByPeak.get(b.id)?.risk_score ?? 0
      return rb - ra
    })
    return peaks.map((p) => ({ peak: p, forecast: firstByPeak.get(p.id) }))
  }, [peaksQ.data, forecastQueries, sort])

  if (peaksQ.isLoading) return <Skeleton className="h-40 w-full" />
  if (peaksQ.isError) {
    return (
      <ErrorState
        title={content.ui.errorTitle}
        message={content.peaks.error}
        retryLabel={content.ui.retry}
        onRetry={() => peaksQ.refetch()}
      />
    )
  }

  return (
    <FadeIn>
      <div className="mb-4">
        <Tabs<SortKey>
          label={content.peaks.sort}
          value={sort}
          onChange={setSort}
          items={[
            { id: 'name', label: content.peaks.sortBy.name },
            { id: 'elevation', label: content.peaks.sortBy.elevation },
            { id: 'risk', label: content.peaks.sortBy.risk },
          ]}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map(({ peak, forecast }) => (
          <PeakCard key={peak.id} peak={peak} forecast={forecast} />
        ))}
      </div>
    </FadeIn>
  )
}
