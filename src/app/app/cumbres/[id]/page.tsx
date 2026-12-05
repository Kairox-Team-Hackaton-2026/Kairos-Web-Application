'use client'

import { Suspense } from 'react'
import { useParams } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { PeakDetail } from '@/features/peaks/components/PeakDetail'
import { useI18n } from '@/lib/i18n'
import { Skeleton } from '@/components/ui/Skeleton'

function CumbreDetailInner() {
  const params = useParams<{ id: string }>()
  const { content } = useI18n()
  const id = params.id

  return (
    <AppShell title={content.peaks.title}>
      <div className="h-full overflow-auto p-4 md:p-6">
        {id ? <PeakDetail peakId={id} /> : <Skeleton className="h-40 w-full" />}
      </div>
    </AppShell>
  )
}

export default function CumbreDetailPage() {
  return (
    <Suspense fallback={<Skeleton className="m-6 h-40" />}>
      <CumbreDetailInner />
    </Suspense>
  )
}
