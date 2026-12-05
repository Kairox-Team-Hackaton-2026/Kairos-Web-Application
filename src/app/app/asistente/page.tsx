'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { ChatWindow } from '@/features/assistant/components/ChatWindow'
import { useI18n } from '@/lib/i18n'
import { FadeIn } from '@/components/motion/FadeIn'
import { Skeleton } from '@/components/ui/Skeleton'

function AsistenteInner() {
  const { content } = useI18n()
  const sp = useSearchParams()
  const peak = sp.get('peak') ?? undefined

  return (
    <AppShell title={content.assistant.title}>
      <FadeIn className="mx-auto h-full max-w-3xl p-4 md:p-6">
        <div className="flex h-[calc(100%-0.5rem)] min-h-[70vh] flex-col">
          <ChatWindow initialPeakId={peak} />
        </div>
      </FadeIn>
    </AppShell>
  )
}

export default function AsistentePage() {
  return (
    <Suspense fallback={<Skeleton className="m-6 h-40" />}>
      <AsistenteInner />
    </Suspense>
  )
}
