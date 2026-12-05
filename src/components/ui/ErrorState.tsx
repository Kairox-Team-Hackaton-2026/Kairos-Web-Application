'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Button } from './Button'
import { Icon } from './Icon'

export type ErrorStateProps = {
  title: ReactNode
  message: ReactNode
  onRetry?: () => void
  retryLabel?: string
  className?: string
}

export function ErrorState({
  title,
  message,
  onRetry,
  retryLabel = 'Reintentar',
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border border-risk-alto/45 bg-panel px-4 py-8 text-center',
        className,
      )}
    >
      <div role="alert" className="flex flex-col items-center gap-2">
        <Icon name="exclamation-circle" className="text-xl text-risk-alto" />
        <p className="font-semibold text-foreground">{title}</p>
        <div className="max-w-prose text-sm text-muted">{message}</div>
      </div>
      {onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  )
}
