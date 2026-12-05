import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type SparklineProps = Omit<
  ComponentPropsWithRef<'svg'>,
  'children' | 'viewBox' | 'values'
> & {
  values: readonly number[]
  label?: string
}

export function Sparkline({
  values,
  label,
  width = 112,
  height = 32,
  stroke = 'currentColor',
  className,
  ...props
}: SparklineProps) {
  let min = Infinity
  let max = -Infinity
  for (const value of values) {
    if (!Number.isFinite(value)) continue
    min = Math.min(min, value)
    max = Math.max(max, value)
  }

  const scale = Number.isFinite(max - min) ? 1 : 0.5
  const range = max * scale - min * scale
  const segments: string[][] = []
  let segment: string[] | undefined
  for (const [index, value] of values.entries()) {
    if (!Number.isFinite(value)) {
      segment = undefined
      continue
    }

    if (!segment) {
      segment = []
      segments.push(segment)
    }

    const x = values.length <= 1 ? 56 : 2 + (108 * index) / (values.length - 1)
    const ratio = range === 0 ? 0.5 : (value * scale - min * scale) / range
    segment.push(`${x},${30 - 28 * ratio}`)
  }

  const accessibleName = label ?? props['aria-label']
  const labelled = Boolean(accessibleName || props['aria-labelledby'])

  return (
    <svg
      {...props}
      role={labelled ? 'img' : undefined}
      aria-label={accessibleName}
      aria-hidden={!labelled || undefined}
      width={width}
      height={height}
      viewBox="0 0 112 32"
      preserveAspectRatio={props.preserveAspectRatio ?? 'none'}
      className={cn('inline-block max-w-full text-glacier-500', className)}
    >
      {segments.map((points) => (
        <polyline
          key={points[0]}
          points={(points.length === 1 ? [points[0], points[0]] : points).join(' ')}
          fill="none"
          stroke={stroke}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
