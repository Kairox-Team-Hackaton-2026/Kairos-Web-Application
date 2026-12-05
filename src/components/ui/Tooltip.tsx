'use client'

import { cloneElement, useId, useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type TooltipProps = {
  content: ReactNode
  children: ReactElement<{ 'aria-describedby'?: string }>
  side?: 'top' | 'right' | 'bottom' | 'left'
  className?: string
}

const positions = {
  top: 'bottom-full left-1/2 -translate-x-1/2 pb-2',
  right: 'left-full top-1/2 -translate-y-1/2 pl-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 pt-2',
  left: 'right-full top-1/2 -translate-y-1/2 pr-2',
}

export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const id = useId()
  const [dismissed, setDismissed] = useState(false)

  return (
    <span
      className={cn('group/tooltip relative inline-flex', className)}
      onPointerEnter={() => setDismissed(false)}
      onFocus={() => setDismissed(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !dismissed) {
          event.stopPropagation()
          setDismissed(true)
        }
      }}
    >
      {cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], id]
          .filter(Boolean)
          .join(' '),
      })}
      <span
        id={id}
        role="tooltip"
        className={cn(
          'invisible absolute z-50 w-max max-w-56',
          positions[side],
          !dismissed && 'group-hover/tooltip:visible group-focus-within/tooltip:visible',
        )}
      >
        <span className="block rounded-md border border-panel-border bg-surface px-2.5 py-1.5 text-xs text-foreground shadow-md">
          {content}
        </span>
      </span>
    </span>
  )
}
