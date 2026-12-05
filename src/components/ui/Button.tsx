'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

const variants = {
  primary: 'border-transparent bg-accent text-accent-fg hover:bg-accent/85',
  secondary: 'border-panel-border bg-panel text-foreground hover:bg-foreground/10',
  ghost: 'border-transparent text-foreground hover:bg-foreground/10',
  danger: 'border-transparent bg-risk-alto text-ink-950 hover:bg-risk-alto/85',
}

const sizes = {
  sm: 'min-h-8 px-3 text-xs',
  md: 'min-h-10 px-4 text-sm',
}

export type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', type = 'button', className, ...props },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
    />
  )
})
