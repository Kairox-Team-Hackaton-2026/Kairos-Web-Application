'use client'

import { useI18n } from '@/lib/i18n'
import { Panel } from '@/components/ui/Panel'

export function Limitations() {
  const { content } = useI18n()
  return (
    <Panel title={content.model.limitations.title}>
      <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
        {content.model.limitations.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Panel>
  )
}
