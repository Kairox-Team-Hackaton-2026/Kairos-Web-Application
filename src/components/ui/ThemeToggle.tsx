'use client'

import { cn } from '@/lib/cn'
import { useI18n } from '@/lib/i18n'
import { useTheme } from '@/lib/theme'
import { Button, type ButtonProps } from './Button'
import { Icon } from './Icon'

export type ThemeToggleProps = Omit<
  ButtonProps,
  'aria-pressed' | 'children' | 'onClick'
>

export function ThemeToggle({
  'aria-label': label,
  className,
  variant = 'ghost',
  size = 'sm',
  ...props
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const { content } = useI18n()
  const isDark = theme === 'dark'

  return (
    <Button
      {...props}
      type="button"
      variant={variant}
      size={size}
      aria-label={
        label ?? `${content.shell.theme.label}: ${content.shell.theme.dark}`
      }
      aria-pressed={isDark}
      onClick={toggleTheme}
      className={cn('aspect-square px-0', className)}
    >
      <Icon name={isDark ? 'moon-stars' : 'sun'} />
    </Button>
  )
}
