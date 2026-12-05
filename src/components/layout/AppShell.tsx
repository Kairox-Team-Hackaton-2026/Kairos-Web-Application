'use client'

import type { ReactNode } from 'react'
import { IconRail } from './IconRail'
import { MobileTabBar } from './MobileTabBar'
import { TopBar } from './TopBar'
import { StaleDataBanner } from './StaleDataBanner'
import { Disclaimer } from './Disclaimer'

export function AppShell({
  title,
  children,
  hideDisclaimer = false,
}: {
  title: string
  children: ReactNode
  hideDisclaimer?: boolean
}) {
  return (
    <div className="flex h-dvh min-h-0 flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
      >
        Skip
      </a>
      <StaleDataBanner />
      <div className="flex min-h-0 flex-1">
        <IconRail />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <TopBar title={title} />
          <main id="main" className="relative min-h-0 flex-1 overflow-hidden pb-16 md:pb-0">
            {children}
          </main>
          {!hideDisclaimer ? (
            <div className="hidden border-t border-panel-border px-3 py-1.5 md:block">
              <Disclaimer />
            </div>
          ) : null}
        </div>
      </div>
      <MobileTabBar />
    </div>
  )
}
