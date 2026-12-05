'use client'

import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { FadeIn } from '@/components/motion/FadeIn'
import { RiskBadge } from '@/features/peaks/components/RiskBadge'
import { formatPeruDateTime } from '@/lib/format'
import { useI18n } from '@/lib/i18n'
import type { DistrictForecast } from '@/types/domain'

export type AlertItem = {
  districtId: string
  name: string
  level: 'alto'
  score: number
  validTime: string
}

export function buildAlerts(
  series: DistrictForecast[][],
  nameById: Map<string, string>,
): AlertItem[] {
  const byDistrict = new Map<string, AlertItem>()
  for (const hour of series) {
    for (const f of hour) {
      if (f.coverage_pct < 30 || f.risk_level !== 'alto') continue
      if (!byDistrict.has(f.district_id)) {
        byDistrict.set(f.district_id, {
          districtId: f.district_id,
          name: nameById.get(f.district_id) ?? f.district_id,
          level: 'alto',
          score: f.risk_score,
          validTime: f.valid_time,
        })
      }
    }
  }
  return [...byDistrict.values()].sort((a, b) => b.score - a.score)
}

export function AlertsPanel({
  alerts,
  onView,
}: {
  alerts: AlertItem[]
  onView: (districtId: string, validTime: string) => void
}) {
  const { content } = useI18n()
  return (
    <FadeIn delay={0.08}>
      <Panel
        title={content.map.alerts.title}
        className="w-[min(100%,300px)] max-h-[320px] overflow-auto"
      >
        {alerts.length === 0 ? (
          <p className="text-sm text-muted">{content.map.alerts.empty}</p>
        ) : (
          <ul className="space-y-2">
            {alerts.slice(0, 8).map((a) => (
              <li
                key={a.districtId}
                className="rounded-xl border border-risk-alto/35 bg-risk-alto/10 p-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{a.name}</p>
                    <p className="label-meta mt-0.5">
                      {formatPeruDateTime(a.validTime)}
                    </p>
                  </div>
                  <RiskBadge level="alto" score={a.score} />
                </div>
                <Button
                  className="mt-2 w-full"
                  size="sm"
                  variant="secondary"
                  onClick={() => onView(a.districtId, a.validTime)}
                >
                  {content.map.alerts.viewOnMap}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </FadeIn>
  )
}
