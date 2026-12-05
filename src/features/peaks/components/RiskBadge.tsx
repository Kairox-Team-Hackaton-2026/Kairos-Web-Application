'use client'

import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { riskLevelColor } from '@/features/map/lib/colorScales'
import { useI18n } from '@/lib/i18n'
import type { RiskLevel } from '@/types/domain'
import { cn } from '@/lib/cn'

const icons: Record<RiskLevel, string> = {
  bajo: 'check-circle-fill',
  medio: 'dash-circle-fill',
  alto: 'exclamation-triangle-fill',
}

export function RiskBadge({
  level,
  score,
  className,
}: {
  level: RiskLevel
  score?: number
  className?: string
}) {
  const { content } = useI18n()
  const tone = level === 'bajo' ? 'ok' : level === 'medio' ? 'warn' : 'danger'
  return (
    <Badge tone={tone} className={cn('gap-1', className)}>
      <Icon
        name={icons[level]}
        className="text-[11px]"
        style={{ color: riskLevelColor(level) }}
      />
      <span>{content.risk[level]}</span>
      {typeof score === 'number' ? (
        <span className="font-mono text-[10px] opacity-80">{score}</span>
      ) : null}
    </Badge>
  )
}
