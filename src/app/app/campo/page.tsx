'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { ReportForm } from '@/features/reports/components/ReportForm'
import { ReportHistory } from '@/features/reports/components/ReportHistory'
import { ModelVsReality } from '@/features/reports/components/ModelVsReality'
import { useI18n } from '@/lib/i18n'
import { FadeIn } from '@/components/motion/FadeIn'
import { Skeleton } from '@/components/ui/Skeleton'

function CampoInner() {
  const { content } = useI18n()
  const sp = useSearchParams()
  const prefill = {
    peak_id: sp.get('peak') ?? undefined,
    temp_c: sp.get('temp') ? Number(sp.get('temp')) : undefined,
    wind_ms: sp.get('wind') ? Number(sp.get('wind')) : undefined,
  }

  return (
    <AppShell title={content.field.title}>
      <FadeIn className="h-full overflow-auto p-4 md:p-6">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2">
          <ReportForm prefill={prefill} />
          <div className="space-y-4">
            <ReportHistory peakId={prefill.peak_id} />
            <ModelVsReality />
          </div>
        </div>
      </FadeIn>
    </AppShell>
  )
}

export default function CampoPage() {
  return (
    <Suspense fallback={<Skeleton className="m-6 h-40" />}>
      <CampoInner />
    </Suspense>
  )
}
