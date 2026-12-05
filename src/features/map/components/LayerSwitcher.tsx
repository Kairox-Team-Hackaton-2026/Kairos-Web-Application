'use client'

import { Panel } from '@/components/ui/Panel'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/cn'
import type { MapVariable } from '@/types/domain'

const vars: MapVariable[] = ['temp_c', 'rh', 'wind', 'risk']

export function LayerSwitcher({
  variable,
  onVariable,
  opacity,
  onOpacity,
  resample,
  onResample,
  open,
}: {
  variable: MapVariable
  onVariable: (v: MapVariable) => void
  opacity: number
  onOpacity: (n: number) => void
  resample: 'nearest' | 'linear'
  onResample: (r: 'nearest' | 'linear') => void
  open: boolean
}) {
  const { content } = useI18n()
  if (!open) return null

  return (
    <Panel title={content.map.layers.title} className="w-[240px]">
      <ul className="space-y-1">
        {vars.map((v) => (
          <li key={v}>
            <button
              type="button"
              aria-pressed={variable === v}
              onClick={() => onVariable(v)}
              className={cn(
                'w-full rounded-xl px-3 py-2 text-left text-sm',
                variable === v
                  ? 'bg-glacier-400/20 text-glacier-200'
                  : 'hover:bg-white/5',
              )}
            >
              {content.map.layers.variables[v]}
            </button>
          </li>
        ))}
      </ul>
      <label className="mt-3 block text-xs text-muted">
        {content.map.layers.opacity}: {opacity}%
        <input
          type="range"
          min={20}
          max={100}
          value={opacity}
          onChange={(e) => onOpacity(Number(e.target.value))}
          className="mt-1 w-full accent-glacier-400"
        />
      </label>
      <button
        type="button"
        aria-pressed={resample === 'nearest'}
        className={cn(
          'mt-2 w-full rounded-xl px-2 py-1.5 text-xs',
          resample === 'nearest' ? 'bg-accent text-accent-fg' : 'hover:bg-foreground/10',
        )}
        onClick={() => onResample(resample === 'nearest' ? 'linear' : 'nearest')}
      >
        {content.map.layers.realCells}
      </button>
    </Panel>
  )
}
