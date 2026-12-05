'use client'

import { useQuery } from '@tanstack/react-query'
import { getDataSource } from '@/lib/data-source'
import { STALE_RUN_HOURS } from '@/lib/constants'
import { hoursAgoLabel } from '@/lib/format'
import { useI18n } from '@/lib/i18n'

export function StaleDataBanner() {
  const { content, t } = useI18n()
  const { data: run } = useQuery({
    queryKey: ['latest-run'],
    queryFn: () => getDataSource().getLatestRun(),
  })

  if (!run) return null
  const hours = hoursAgoLabel(run.created_at)
  if (hours < STALE_RUN_HOURS) return null

  return (
    <div
      role="status"
      className="border-b border-risk-medio/30 bg-risk-medio/15 px-3 py-1.5 text-center text-xs text-risk-medio"
    >
      {t(content.shell.staleData, { hours })}
    </div>
  )
}
