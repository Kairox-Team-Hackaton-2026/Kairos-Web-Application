import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type CardProps = ComponentPropsWithRef<'div'>

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-2xl border border-panel-border bg-panel p-4 text-foreground',
        className,
      )}
    />
  )
}
