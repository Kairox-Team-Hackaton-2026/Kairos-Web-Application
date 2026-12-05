'use client'

import { Panel } from '@/components/ui/Panel'
import { FadeIn } from '@/components/motion/FadeIn'
import { riskLevelColor, riskColor, rgbaCss } from '../lib/colorScales'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/cn'
import type { DistrictForecast } from '@/types/domain'
import type { DistrictMeta } from '@/lib/data-source'

export function DistrictRanking({
  forecasts,
  districts,
  selectedId,
  onSelect,
}: {
  forecasts: DistrictForecast[]
  districts: DistrictMeta[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  const { content } = useI18n()
  const nameById = new Map(districts.map((d) => [d.id, d.name]))
  const ranked = [...forecasts]
    .filter((f) => f.coverage_pct >= 30)
    .sort((a, b) => b.risk_score - a.risk_score)
    .slice(0, 12)

  return (
    <FadeIn delay={0.05}>
      <Panel
        title={content.map.districts.title}
        className="flex max-h-[300px] w-[min(100%,280px)] flex-col"
      >
        <ul className="min-h-0 flex-1 space-y-1 overflow-auto pr-1">
          {ranked.map((f) => (
            <li key={f.district_id}>
              <button
                type="button"
                onClick={() => onSelect(f.district_id)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm transition hover:bg-white/5',
                  selectedId === f.district_id && 'bg-white/10 ring-1 ring-glacier-400/30',
                )}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/20"
                  style={{ background: riskLevelColor(f.risk_level) }}
                  aria-hidden
                />
                <span className="min-w-0 flex-1 truncate font-medium">
                  {nameById.get(f.district_id) ?? f.district_id}
                </span>
                <span
                  className="rounded-lg px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white"
                  style={{
                    background: rgbaCss(riskColor(f.risk_score, 220)),
                  }}
                >
                  {f.risk_score}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </FadeIn>
  )
}
