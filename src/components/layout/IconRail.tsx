'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { Tooltip } from '@/components/ui/Tooltip'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

const items = [
  { href: '/app', icon: 'map', key: 'map' as const },
  { href: '/app/cumbres', icon: 'mountain', key: 'peaks' as const },
  { href: '/app/campo', icon: 'journal-text', key: 'field' as const },
  { href: '/app/asistente', icon: 'chat-dots', key: 'assistant' as const },
  { href: '/app/modelo', icon: 'cpu', key: 'model' as const },
]

export function IconRail() {
  const pathname = usePathname()
  const { content } = useI18n()

  return (
    <nav
      aria-label={content.shell.mainNavLabel}
      className="hidden h-full w-14 shrink-0 flex-col items-center gap-1 border-r border-panel-border bg-ink-950/90 py-3 md:flex"
    >
      <Link
        href="/app"
        className="mb-3 font-display text-sm font-semibold tracking-heading text-glacier-300"
        aria-label={content.brand.product}
      >
        {content.brand.product.charAt(0)}
      </Link>
      {items.map(({ href, icon, key }) => {
        const active = href === '/app' ? pathname === '/app' : pathname.startsWith(href)
        return (
          <Tooltip key={href} content={content.nav[key]} side="right">
            <Link
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-xl text-lg transition',
                active
                  ? 'bg-glacier-400/15 text-glacier-300'
                  : 'text-muted hover:bg-white/5 hover:text-foreground',
              )}
            >
              {active ? (
                <span className="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-glacier-400" />
              ) : null}
              <Icon name={icon} />
              <span className="sr-only">{content.nav[key]}</span>
            </Link>
          </Tooltip>
        )
      })}
    </nav>
  )
}
