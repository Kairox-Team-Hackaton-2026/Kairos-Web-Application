'use client'

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatPeruTime } from '@/lib/format'
import { useI18n } from '@/lib/i18n'
import type { PeakForecast } from '@/types/domain'

export function HourlyChart({ forecasts }: { forecasts: PeakForecast[] }) {
  const { content } = useI18n()
  const data = forecasts.map((f) => ({
    time: formatPeruTime(f.valid_time),
    wayra: f.temp_c,
    gfs: f.gfs_temp_c,
    wind: f.wind_ms,
    chill: f.wind_chill_c,
  }))

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="time" tick={{ fill: '#8b93a1', fontSize: 10 }} />
          <YAxis tick={{ fill: '#8b93a1', fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              background: '#0a0c0f',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="wayra"
            name={content.peaks.chart.wayraTemperature}
            stroke="#4aadc4"
            dot={false}
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="gfs"
            name={content.peaks.chart.gfsTemperature}
            stroke="#8b93a1"
            strokeDasharray="4 4"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="wind"
            name={content.peaks.chart.wind}
            stroke="#dcb43c"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
