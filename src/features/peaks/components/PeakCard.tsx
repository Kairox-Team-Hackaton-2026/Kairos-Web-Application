'use client'

import Link from 'next/link'
import { RiskBadge } from './RiskBadge'
import { Card } from '@/components/ui/Card'
import { useI18n } from '@/lib/i18n'
import type { Peak, PeakForecast } from '@/types/domain'

export function PeakCard({ peak, forecast }: { peak: Peak; forecast?: PeakForecast }) {
  const { content } = useI18n()
  return (
    <Link href={`/app/cumbres/${peak.id}`} className="block">
      <Card className="transition hover:border-glacier-400/40">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-heading">
              {peak.name}
            </h2>
            <p className="label-meta mt-1">
              {peak.elevation_m} m · {peak.zone}
            </p>
            <p className="mt-1 text-[11px] text-muted">
              {content.peaks.coordinatesPending}
            </p>
          </div>
          {forecast ? (
            <RiskBadge level={forecast.risk_level} score={forecast.risk_score} />
          ) : null}
        </div>
      </Card>
    </Link>
  )
}
