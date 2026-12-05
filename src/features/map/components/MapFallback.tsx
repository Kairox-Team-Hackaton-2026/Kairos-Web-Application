'use client'

import Link from 'next/link'
import { Panel } from '@/components/ui/Panel'
import { RiskBadge } from '@/features/peaks/components/RiskBadge'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/cn'
import { riskLevelColor } from '../lib/colorScales'
import type { DistrictForecast, Peak } from '@/types/domain'
import type { DistrictMeta } from '@/lib/data-source'

export function MapFallback({
  forecasts,
  districts,
  peaks,
  selectedId,
  onSelectDistrict,
}: {
  forecasts: DistrictForecast[]
  districts: DistrictMeta[]
  peaks: Peak[]
  selectedId: string
  onSelectDistrict: (id: string) => void
}) {
  const { content } = useI18n()
  const nameById = new Map(districts.map((d) => [d.id, d.name]))
  const ranked = [...forecasts]
    .filter((f) => f.coverage_pct >= 30)
    .sort((a, b) => b.risk_score - a.risk_score)
    .slice(0, 20)

  return (
    <div className="flex h-full flex-col gap-4 overflow-auto bg-background p-4 md:p-6">
      <Panel className="border-risk-medio/40">
        <p className="text-sm text-foreground">{content.map.webglUnavailable}</p>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={content.map.districts.title}>
          <ul className="max-h-[50vh] space-y-1 overflow-auto pr-1">
            {ranked.map((f) => (
              <li key={f.district_id}>
                <button
                  type="button"
                  onClick={() => onSelectDistrict(f.district_id)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-sm hover:bg-white/5',
                    selectedId === f.district_id && 'bg-white/10',
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: riskLevelColor(f.risk_level) }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {nameById.get(f.district_id) ?? f.district_id}
                  </span>
                  <RiskBadge level={f.risk_level} score={f.risk_score} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title={content.nav.peaks}>
          <ul className="space-y-2">
            {peaks.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/app/cumbres/${p.id}`}
                  className="flex items-center justify-between rounded-xl border border-panel-border bg-white/5 px-3 py-2 text-sm hover:border-glacier-400/40"
                >
                  <span>
                    <span className="font-medium">{p.name}</span>
                    <span className="ml-2 text-xs text-muted">
                      {p.elevation_m} m
                    </span>
                  </span>
                  <span className="text-xs text-glacier-300">
                    {content.peaks.viewDetail.replace('{peak}', p.name)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
