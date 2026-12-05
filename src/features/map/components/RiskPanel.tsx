'use client'

import { Panel } from '@/components/ui/Panel'
import { Gauge } from '@/components/ui/Gauge'
import { Sparkline } from '@/components/ui/Sparkline'
import { RiskBadge } from '@/features/peaks/components/RiskBadge'
import { FadeIn } from '@/components/motion/FadeIn'
import { riskColor, rgbaCss } from '../lib/colorScales'
import { useI18n } from '@/lib/i18n'
import type { RiskLevel } from '@/types/domain'

export function RiskPanel({
  name,
  score,
  level,
  sparkline,
}: {
  name: string
  score: number
  level: RiskLevel
  sparkline: number[]
}) {
  const { content, t } = useI18n()
  return (
    <FadeIn>
      <Panel title={content.map.risk.title} className="w-[min(100%,280px)]">
        <p className="truncate text-sm font-semibold tracking-tight">{name}</p>
        <div className="mt-2 flex items-end justify-between gap-2">
          <p
            className="font-display text-4xl font-semibold tracking-display"
            style={{ color: rgbaCss(riskColor(score, 255)) }}
          >
            {t(content.map.risk.indexValue, { score })}
          </p>
          <RiskBadge level={level} />
        </div>
        <Gauge
          className="mt-3"
          value={score}
          label={content.map.risk.index}
          labels={[content.risk.bajo, content.risk.alto]}
        />
        <p className="label-meta mt-3">{content.map.risk.next48}</p>
        <Sparkline
          className="mt-1 h-9 w-full"
          values={sparkline}
          label={content.map.risk.trend}
        />
      </Panel>
    </FadeIn>
  )
}
