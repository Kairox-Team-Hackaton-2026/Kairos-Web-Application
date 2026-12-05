import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

const tones = {
  default: 'border-panel-border bg-panel',
  glacier: 'border-accent/40 bg-accent/15',
  ok: 'border-risk-bajo/60 bg-risk-bajo/15',
  warn: 'border-risk-medio/60 bg-risk-medio/15',
  danger: 'border-risk-alto/60 bg-risk-alto/15',
}

export type BadgeProps = ComponentPropsWithRef<'span'> & {
  tone?: keyof typeof tones
}

export function Badge({ tone = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium text-foreground',
        tones[tone],
        className,
      )}
    />
  )
}
