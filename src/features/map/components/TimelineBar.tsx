'use client'

import { useEffect, useEffectEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Tabs } from '@/components/ui/Tabs'
import { formatPeruTime } from '@/lib/format'
import { riskLevelColor } from '../lib/colorScales'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/cn'
import type { RiskLevel, TimelineRange } from '@/types/domain'

export function TimelineBar({
  hours,
  levels,
  index,
  onIndexChange,
  playing,
  onPlayingChange,
  range,
  onRangeChange,
  speedMs,
  onSpeedChange,
}: {
  hours: string[]
  levels: RiskLevel[]
  index: number
  onIndexChange: (i: number) => void
  playing: boolean
  onPlayingChange: (p: boolean) => void
  range: TimelineRange
  onRangeChange: (r: TimelineRange) => void
  speedMs: number
  onSpeedChange: (ms: number) => void
}) {
  const { content, t } = useI18n()
  const { timeline } = content.map
  const advance = useEffectEvent(() => {
    onIndexChange((index + 1) % hours.length)
  })

  useEffect(() => {
    if (!playing || hours.length === 0) return
    const timer = window.setInterval(() => advance(), speedMs)
    return () => window.clearInterval(timer)
  }, [playing, speedMs, hours.length])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget || hours.length === 0) return
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      onIndexChange(Math.min(hours.length - 1, index + 1))
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      onIndexChange(Math.max(0, index - 1))
    } else if (e.key === ' ') {
      e.preventDefault()
      onPlayingChange(!playing)
    }
  }

  const visible = range === '24h' ? hours.slice(0, 24) : hours
  const visibleLevels = range === '24h' ? levels.slice(0, 24) : levels

  return (
    <div
      className="panel-glass w-full max-w-4xl px-3 py-2"
      role="group"
      aria-label={content.map.timeline.title}
      onKeyDown={onKeyDown}
      tabIndex={0}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <p className="label-meta mr-auto">{content.map.timeline.title}</p>
        <Button
          size="sm"
          variant="secondary"
          aria-label={playing ? content.map.timeline.pause : content.map.timeline.play}
          onClick={() => onPlayingChange(!playing)}
        >
          <Icon name={playing ? 'pause-fill' : 'play-fill'} />
        </Button>
        <Tabs<TimelineRange>
          label={timeline.range}
          value={range}
          onChange={onRangeChange}
          items={[
            { id: '24h', label: content.map.timeline.ranges['24h'] },
            { id: '48h', label: content.map.timeline.ranges['48h'] },
          ]}
        />
        <Button size="sm" variant="ghost" onClick={() => onIndexChange(0)}>
          {content.map.timeline.now}
        </Button>
        <label className="flex items-center gap-1 text-[10px] text-muted">
          {content.map.timeline.speed}
          <select
            className="rounded-lg border border-panel-border bg-ink-900 px-1 py-0.5 text-xs text-foreground"
            value={speedMs}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            aria-label={content.map.timeline.speed}
          >
            <option value={800}>1×</option>
            <option value={400}>2×</option>
            <option value={200}>4×</option>
          </select>
        </label>
      </div>
      <div
        className="flex gap-0.5 overflow-x-auto"
        role="slider"
        aria-label={timeline.label}
        aria-valuemin={0}
        aria-valuemax={visible.length - 1}
        aria-valuenow={index}
        aria-valuetext={
          hours[index]
            ? t(timeline.valueText, {
                time: formatPeruTime(hours[index]!),
                risk: content.risk[levels[index] ?? 'bajo'],
              })
            : undefined
        }
      >
        {visible.map((h, i) => (
          <button
            key={h}
            type="button"
            title={formatPeruTime(h)}
            onClick={() => onIndexChange(i)}
            className={cn(
              'h-8 min-w-[10px] flex-1 rounded-md transition',
              i === index && 'ring-2 ring-glacier-400 ring-offset-1 ring-offset-ink-900',
            )}
            style={{
              background: riskLevelColor(visibleLevels[i] ?? 'bajo'),
              opacity: i === index ? 1 : 0.7,
            }}
          />
        ))}
      </div>
      <p className="mt-1 text-center font-mono text-[11px] text-muted">
        {hours[index] ? formatPeruTime(hours[index]!) : '—'} (UTC−5)
      </p>
    </div>
  )
}
