'use client'

import { useI18n } from '@/lib/i18n'
import type { MapVariable } from '@/types/domain'

export function Legend({ variable }: { variable: MapVariable }) {
  const { content } = useI18n()
  const label = content.map.layers.variables[variable]

  if (variable === 'risk') {
    return (
      <div className="panel-glass min-w-[180px] px-3 py-2.5">
        <p className="label-meta mb-2">{label}</p>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 flex-1 rounded-full bg-gradient-to-r from-[#34a862] via-[#dcb437] to-[#d24632]" />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-muted">
          <span>{content.risk.bajo}</span>
          <span>{content.risk.medio}</span>
          <span>{content.risk.alto}</span>
        </div>
      </div>
    )
  }

  const gradient =
    variable === 'temp_c'
      ? 'from-[#1e3c8c] via-[#4aadc4] to-[#dc5032]'
      : variable === 'rh'
        ? 'from-[#f5f0dc] to-[#2864b4]'
        : 'from-[#c8dce6] to-[#5028a0]'

  return (
    <div className="panel-glass px-3 py-2.5">
      <p className="label-meta mb-1.5">{label}</p>
      <div className={`h-2.5 w-44 rounded-full bg-gradient-to-r ${gradient}`} />
    </div>
  )
}
