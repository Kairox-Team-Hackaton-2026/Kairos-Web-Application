'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useI18n } from '@/lib/i18n'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { LanguageSelect } from '@/components/ui/LanguageSelect'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { ModeBadge } from './ModeBadge'
import { CommandPalette } from './CommandPalette'

export function TopBar({ title }: { title: string }) {
  const { content } = useI18n()
  const [cmdOpen, setCmdOpen] = useState(false)

  return (
    <>
      <header className="flex h-14 items-center gap-3 border-b border-panel-border px-3 md:px-4">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-sm font-semibold uppercase tracking-heading md:text-base">
            {title}
          </h1>
        </div>
        <ModeBadge />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setCmdOpen(true)}
          aria-label={content.shell.search}
          aria-keyshortcuts="Control+K Meta+K"
        >
          <Icon name="search" />
          <span className="hidden sm:inline">{content.shell.search}</span>
          <kbd className="hidden rounded bg-black/30 px-1.5 font-mono text-[10px] md:inline">
            Ctrl K
          </kbd>
        </Button>
        <div className="hidden w-36 lg:block">
          <LanguageSelect className="w-full" />
        </div>
        <ThemeToggle aria-label={content.shell.theme.label} />
        <Link
          href="/app/asistente"
          className="hidden h-8 items-center gap-2 rounded-xl bg-accent px-3 text-xs font-medium text-accent-fg sm:inline-flex"
        >
          <Icon name="stars" />
          {content.shell.askAssistant}
        </Link>
      </header>
      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </>
  )
}
