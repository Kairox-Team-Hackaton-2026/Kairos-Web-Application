import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

/** Bootstrap Icons (misma librería que erp-core_frontend). */
export function Icon({
  name,
  className,
  label,
  style,
}: {
  name: string
  className?: string
  label?: string
  style?: CSSProperties
}) {
  return (
    <i
      className={cn('bi', `bi-${name}`, className)}
      style={style}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  )
}
