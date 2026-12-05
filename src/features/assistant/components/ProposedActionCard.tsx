'use client'

import { useRouter } from 'next/navigation'
import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { useI18n } from '@/lib/i18n'
import type { ProposedAction, ProposedActionType } from '@/types/domain'

const ALLOWED: ProposedActionType[] = ['create_field_report', 'open_peak', 'show_on_map']

export function isAllowedAction(
  action: ProposedAction | undefined,
): action is ProposedAction {
  return Boolean(action && ALLOWED.includes(action.type))
}

export function ProposedActionCard({
  action,
  onCancel,
}: {
  action: ProposedAction
  onCancel: () => void
}) {
  const { content } = useI18n()
  const router = useRouter()

  if (!isAllowedAction(action)) return null

  const confirm = () => {
    const peakId = String(action.payload.peak_id ?? '')
    if (action.type === 'create_field_report') {
      const q = new URLSearchParams()
      if (peakId) q.set('peak', peakId)
      if (action.payload.temp_c != null) q.set('temp', String(action.payload.temp_c))
      if (action.payload.wind_ms != null) q.set('wind', String(action.payload.wind_ms))
      router.push(`/app/campo?${q.toString()}`)
    } else if (action.type === 'open_peak' && peakId) {
      router.push(`/app/cumbres/${peakId}`)
    } else if (action.type === 'show_on_map' && peakId) {
      router.push(`/app?peak=${peakId}`)
    }
  }

  return (
    <Panel title={content.assistant.actions.title} className="mt-2">
      <p className="text-sm">{action.label}</p>
      <p className="mt-1 text-xs text-muted">{content.assistant.actions.disclaimer}</p>
      <div className="mt-3 flex gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {content.assistant.actions.cancel}
        </Button>
        <Button size="sm" onClick={confirm}>
          {content.assistant.actions.confirm}
        </Button>
      </div>
    </Panel>
  )
}
