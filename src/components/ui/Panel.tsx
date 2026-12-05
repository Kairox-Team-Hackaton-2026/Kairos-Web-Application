import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type PanelProps = Omit<ComponentPropsWithRef<'section'>, 'title'> & {
  title?: ReactNode
  action?: ReactNode
}

export function Panel({ title, action, children, className, ...props }: PanelProps) {
  return (
    <section {...props} className={cn('panel-glass p-4 text-foreground', className)}>
      {(title != null || action != null) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title != null && <h2 className="text-base font-semibold">{title}</h2>}
          {action != null && <div className="ms-auto">{action}</div>}
        </div>
      )}
      {children}
    </section>
  )
}
