'use client'

import { useCallback, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/cn'

export function CompareSlider({
  className,
  onRatioChange,
}: {
  className?: string
  onRatioChange: (ratio: number) => void
}) {
  const { content } = useI18n()
  const { compare } = content.map
  const [ratio, setRatio] = useState(0.5)
  const track = useRef<HTMLDivElement>(null)

  const update = useCallback(
    (clientX: number) => {
      const el = track.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const next = Math.max(0.05, Math.min(0.95, (clientX - rect.left) / rect.width))
      setRatio(next)
      onRatioChange(next)
    },
    [onRatioChange],
  )

  return (
    <div
      ref={track}
      className={cn(
        'panel-glass relative h-12 w-full max-w-md touch-none select-none px-3',
        className,
      )}
      role="slider"
      aria-label={compare.sliderLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(ratio * 100)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          const next = Math.max(0.05, ratio - 0.05)
          setRatio(next)
          onRatioChange(next)
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          const next = Math.min(0.95, ratio + 0.05)
          setRatio(next)
          onRatioChange(next)
        }
      }}
      onPointerDown={(e) => {
        ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
        update(e.clientX)
      }}
      onPointerMove={(e) => {
        if (e.buttons !== 1) return
        update(e.clientX)
      }}
    >
      <div className="flex h-full items-center justify-between text-[11px] font-medium">
        <span>{compare.gfs}</span>
        <span className="text-glacier-300">{compare.wayra}</span>
      </div>
      <div
        className="absolute top-1 bottom-1 w-0.5 bg-glacier-400"
        style={{ left: `${ratio * 100}%` }}
        aria-hidden
      />
      <div
        className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-panel-border bg-ink-800 shadow"
        style={{ left: `${ratio * 100}%` }}
        aria-hidden
      />
    </div>
  )
}
