'use client'

import { useI18n } from '@/lib/i18n'
import { Panel } from '@/components/ui/Panel'

export function HowItWorks() {
  const { content } = useI18n()
  const { howItWorks } = content.model
  return (
    <Panel title={howItWorks.title}>
      <svg
        viewBox="0 0 640 160"
        className="mb-4 w-full text-glacier-300"
        role="img"
        aria-label={howItWorks.diagramLabel}
      >
        <rect
          x="20"
          y="40"
          width="140"
          height="80"
          rx="16"
          fill="rgba(74,173,196,0.15)"
          stroke="currentColor"
        />
        <text x="90" y="85" textAnchor="middle" fill="currentColor" fontSize="12">
          {howItWorks.gfs}
        </text>
        <rect
          x="250"
          y="40"
          width="140"
          height="80"
          rx="16"
          fill="rgba(255,255,255,0.06)"
          stroke="currentColor"
        />
        <text x="320" y="85" textAnchor="middle" fill="currentColor" fontSize="12">
          {howItWorks.terrain}
        </text>
        <rect
          x="480"
          y="40"
          width="140"
          height="80"
          rx="16"
          fill="rgba(74,173,196,0.25)"
          stroke="currentColor"
        />
        <text x="550" y="85" textAnchor="middle" fill="currentColor" fontSize="12">
          {howItWorks.output}
        </text>
        <path
          d="M165 80 H240"
          stroke="currentColor"
          strokeWidth="2"
          markerEnd="url(#arrow)"
        />
        <path d="M395 80 H470" stroke="currentColor" strokeWidth="2" />
        <defs>
          <marker
            id="arrow"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
          </marker>
        </defs>
      </svg>
      <ol className="space-y-3">
        {howItWorks.bullets.map((step, i) => (
          <li key={step} className="flex items-start gap-2 rounded-xl bg-white/5 p-3">
            <span className="label-meta" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="text-sm text-muted">{step}</p>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
