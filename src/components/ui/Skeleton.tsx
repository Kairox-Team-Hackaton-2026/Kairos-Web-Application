import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type SkeletonProps = ComponentPropsWithRef<'div'>

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={cn('h-4 rounded-md bg-ink-400/20 motion-safe:animate-pulse', className)}
    />
  )
}
