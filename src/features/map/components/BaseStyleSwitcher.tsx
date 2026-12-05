'use client'

import { Tabs } from '@/components/ui/Tabs'
import { useI18n } from '@/lib/i18n'
import type { BaseStyle } from '@/types/domain'

export function BaseStyleSwitcher({
  value,
  onChange,
  layersOpen,
  onToggleLayers,
}: {
  value: BaseStyle
  onChange: (v: BaseStyle) => void
  layersOpen: boolean
  onToggleLayers: () => void
}) {
  const { content } = useI18n()
  return (
    <div className="panel-glass flex items-center gap-2 px-2.5 py-2 shadow-lg">
      <Tabs<BaseStyle>
        label={content.map.baseStyle.label}
        value={value}
        onChange={onChange}
        items={[
          { id: 'map', label: content.map.baseStyle.map },
          { id: 'satellite', label: content.map.baseStyle.satellite },
        ]}
      />
      <button
        type="button"
        aria-expanded={layersOpen}
        onClick={onToggleLayers}
        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
          layersOpen
            ? 'bg-accent text-accent-fg shadow-sm'
            : 'text-muted hover:bg-white/5 hover:text-foreground'
        }`}
      >
        {content.map.layers.title}
      </button>
    </div>
  )
}
