import type { PeakForecast, RiskLevel } from '@/types/domain'

export type WindowSpan = {
  startIndex: number
  endIndex: number
  length: number
}

/** Agrupa horas consecutivas con risk_level 'bajo'. */
export function consecutiveLowWindows(
  forecasts: PeakForecast[],
): WindowSpan[] {
  const windows: WindowSpan[] = []
  let start: number | null = null
  for (let i = 0; i < forecasts.length; i++) {
    if (forecasts[i]?.risk_level === 'bajo') {
      if (start === null) start = i
    } else if (start !== null) {
      windows.push({ startIndex: start, endIndex: i - 1, length: i - start })
      start = null
    }
  }
  if (start !== null) {
    windows.push({
      startIndex: start,
      endIndex: forecasts.length - 1,
      length: forecasts.length - start,
    })
  }
  return windows
}

export function bestLowWindow(forecasts: PeakForecast[]): WindowSpan | null {
  const wins = consecutiveLowWindows(forecasts)
  if (wins.length === 0) return null
  return wins.reduce((a, b) => (b.length > a.length ? b : a))
}

export type DepartureSlice = {
  startIndex: number
  hours: PeakForecast[]
  worstLevel: RiskLevel
  maxWind: number
}

const LEVEL_RANK: Record<RiskLevel, number> = {
  bajo: 0,
  medio: 1,
  alto: 2,
}

export function sliceDeparture(
  forecasts: PeakForecast[],
  startIndex: number,
  durationHours: number,
): DepartureSlice {
  const hours = forecasts.slice(startIndex, startIndex + durationHours)
  let worst: RiskLevel = 'bajo'
  let maxWind = 0
  for (const h of hours) {
    if (LEVEL_RANK[h.risk_level] > LEVEL_RANK[worst]) worst = h.risk_level
    if (h.wind_ms > maxWind) maxWind = h.wind_ms
  }
  return { startIndex, hours, worstLevel: worst, maxWind }
}

export function compareDepartures(
  forecasts: PeakForecast[],
  aStart: number,
  bStart: number,
  durationHours: number,
): { a: DepartureSlice; b: DepartureSlice } {
  return {
    a: sliceDeparture(forecasts, aStart, durationHours),
    b: sliceDeparture(forecasts, bStart, durationHours),
  }
}
