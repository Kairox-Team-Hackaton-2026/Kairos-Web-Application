'use client'

import { AppShell } from '@/components/layout/AppShell'
import { HowItWorks } from '@/features/model-info/components/HowItWorks'
import { MetricsCard } from '@/features/model-info/components/MetricsCard'
import { Limitations } from '@/features/model-info/components/Limitations'
import { useI18n } from '@/lib/i18n'
import { FadeIn } from '@/components/motion/FadeIn'

export default function ModeloPage() {
  const { content } = useI18n()
  return (
    <AppShell title={content.model.title}>
      <FadeIn className="mx-auto h-full max-w-4xl space-y-4 overflow-auto p-4 md:p-6">
        <HowItWorks />
        <MetricsCard />
        <Limitations />
      </FadeIn>
    </AppShell>
  )
}
