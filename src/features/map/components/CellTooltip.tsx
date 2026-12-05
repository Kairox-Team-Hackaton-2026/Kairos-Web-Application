'use client'

import { formatNumber } from '@/lib/format'
import { useI18n } from '@/lib/i18n'

export function CellTooltip({
  lat,
  lon,
  value,
  elev,
  visible,
  x,
  y,
}: {
  lat: number
  lon: number
  value: string
  elev?: number
  visible: boolean
  x: number
  y: number
}) {
  const { content } = useI18n()
  if (!visible) return null
  return (
    <div
      className="pointer-events-none absolute z-20 rounded-xl border border-panel-border bg-ink-900/95 px-2.5 py-1.5 text-xs shadow-lg"
      style={{ left: x + 12, top: y + 12 }}
    >
      <p className="font-medium">{value}</p>
      <p className="font-mono text-[10px] text-muted">
        {formatNumber(lat, 3)}, {formatNumber(lon, 3)}
      </p>
      {typeof elev === 'number' ? (
        <p className="text-[10px] text-muted">
          {content.map.cell.elevation}: {Math.round(elev)} m
        </p>
      ) : null}
    </div>
  )
}
