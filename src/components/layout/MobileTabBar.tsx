'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

const items = [
  { href: '/app', icon: 'map', key: 'map' as const },
  { href: '/app/cumbres', icon: 'mountain', key: 'peaks' as const },
  { href: '/app/campo', icon: 'journal-text', key: 'field' as const },
  { href: '/app/asistente', icon: 'chat-dots', key: 'assistant' as const },
  { href: '/app/modelo', icon: 'cpu', key: 'model' as const },
]

export function MobileTabBar() {
  const pathname = usePathname()
  const { content } = useI18n()

  return (
    <nav
      aria-label={content.shell.mainNavLabel}
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-panel-border bg-ink-950/95 backdrop-blur md:hidden"
    >
      {items.map(({ href, icon, key }) => {
        const active =
          href === '/app' ? pathname === '/app' : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px]',
              active ? 'text-glacier-300' : 'text-muted',
            )}
          >
            <Icon name={icon} className="text-base" />
            {content.nav[key]}
          </Link>
        )
      })}
    </nav>
  )
}
