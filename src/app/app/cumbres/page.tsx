'use client'

import { AppShell } from '@/components/layout/AppShell'
import { PeakList } from '@/features/peaks/components/PeakList'
import { useI18n } from '@/lib/i18n'

export default function CumbresPage() {
  const { content } = useI18n()
  return (
    <AppShell title={content.peaks.title}>
      <div className="h-full overflow-auto p-4 md:p-6">
        <PeakList />
      </div>
    </AppShell>
  )
}
