'use client'

import { useMemo, useState } from 'react'
import { Panel } from '@/components/ui/Panel'
import { Select } from '@/components/ui/Select'
import { RiskBadge } from './RiskBadge'
import { bestLowWindow, compareDepartures } from '../lib/departure'
import { formatPeruTime, formatWind } from '@/lib/format'
import { useI18n } from '@/lib/i18n'
import type { PeakForecast } from '@/types/domain'

export function DeparturePlanner({ forecasts }: { forecasts: PeakForecast[] }) {
  const { content, t } = useI18n()
  const [duration, setDuration] = useState(8)
  const [aStart, setAStart] = useState(3)
  const [bStart, setBStart] = useState(6)

  const best = useMemo(() => bestLowWindow(forecasts), [forecasts])
  const cmp = useMemo(
    () => compareDepartures(forecasts, aStart, bStart, duration),
    [forecasts, aStart, bStart, duration],
  )

  const hourOptions = forecasts.map((f, i) => ({
    value: String(i),
    label: formatPeruTime(f.valid_time),
  }))

  return (
    <Panel title={content.peaks.planner.title}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Select
          label={content.peaks.planner.duration}
          value={String(duration)}
          onChange={(v) => setDuration(Number(v))}
          options={[6, 8, 10, 12].map((h) => ({
            value: String(h),
            label: `${h} h`,
          }))}
        />
        <Select
          label={content.peaks.planner.firstDeparture}
          value={String(aStart)}
          onChange={(v) => setAStart(Number(v))}
          options={hourOptions}
        />
        <Select
          label={content.peaks.planner.secondDeparture}
          value={String(bStart)}
          onChange={(v) => setBStart(Number(v))}
          options={hourOptions}
        />
      </div>

      {best ? (
        <p className="mt-3 text-sm text-glacier-300">
          {content.peaks.planner.favorableWindow}:{' '}
          {formatPeruTime(forecasts[best.startIndex]!.valid_time)} →{' '}
          {formatPeruTime(forecasts[best.endIndex]!.valid_time)} ({best.length} h)
        </p>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[cmp.a, cmp.b].map((slice, idx) => {
          const start = forecasts[slice.startIndex]
          if (!start) return null
          return (
            <div
              key={idx}
              className="rounded-2xl border border-panel-border bg-white/5 p-3"
            >
              <p className="text-sm font-medium">
                {t(content.peaks.planner.departAt, {
                  time: formatPeruTime(start.valid_time),
                })}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-muted">
                  {content.peaks.planner.worstRisk}
                </span>
                <RiskBadge level={slice.worstLevel} />
              </div>
              <p className="mt-2 text-xs text-muted">
                {content.peaks.planner.maxWind}: {formatWind(slice.maxWind)}
              </p>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
