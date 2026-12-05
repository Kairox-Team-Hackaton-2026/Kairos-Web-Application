'use client'

import { Suspense } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { OperationalMapDynamic } from '@/features/map/components/OperationalMapDynamic'
import { useI18n } from '@/lib/i18n'
import { Skeleton } from '@/components/ui/Skeleton'

function MapPageInner() {
  const { content } = useI18n()
  return (
    <AppShell title={content.map.title} hideDisclaimer>
      <OperationalMapDynamic />
    </AppShell>
  )
}

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center">
          <Skeleton className="h-40 w-80" />
        </div>
      }
    >
      <MapPageInner />
    </Suspense>
  )
}
