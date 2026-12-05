import { cn } from '@/lib/cn'

export type GaugeProps = {
  value: number
  label?: string
  labels?: readonly [string, string]
  className?: string
}

export function Gauge({ value, label = 'Riesgo', labels, className }: GaugeProps) {
  const risk = Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value))
  const reading = `${Math.round(risk)} %`

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={risk}
      aria-valuetext={reading}
      className={cn('space-y-2', className)}
    >
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-semibold text-foreground tabular-nums">{reading}</span>
      </div>
      <div className="rounded-full bg-linear-to-r from-risk-bajo via-risk-medio to-risk-alto px-1">
        <div className="relative h-2.5">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 w-1 -translate-x-1/2 rounded-full bg-white ring-1 ring-ink-950"
            style={{ left: `${risk}%` }}
          />
        </div>
      </div>
      {labels && (
        <div className="flex justify-between gap-2 text-xs text-muted">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </div>
      )}
    </div>
  )
}
