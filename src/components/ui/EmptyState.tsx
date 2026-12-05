import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type EmptyStateProps = {
  title: ReactNode
  message?: ReactNode
  body?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({
  title,
  message,
  body,
  icon,
  action,
  className,
}: EmptyStateProps) {
  const description = message ?? body
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2 rounded-xl border border-dashed border-panel-border bg-panel px-4 py-8 text-center',
        className,
      )}
    >
      {icon != null && (
        <span aria-hidden="true" className="text-accent">
          {icon}
        </span>
      )}
      <p className="font-semibold text-foreground">{title}</p>
      {description != null && (
        <div className="max-w-prose text-sm text-muted">{description}</div>
      )}
      {action != null && <div className="mt-2">{action}</div>}
    </div>
  )
}
