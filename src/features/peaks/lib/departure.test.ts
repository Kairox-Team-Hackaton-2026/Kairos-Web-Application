import { describe, expect, it } from 'vitest'
import {
  bestLowWindow,
  compareDepartures,
  consecutiveLowWindows,
} from './departure'
import type { PeakForecast } from '@/types/domain'

function fc(level: PeakForecast['risk_level'], wind = 3): PeakForecast {
  return {
    id: 'x',
    run_id: 'r',
    peak_id: 'p',
    valid_time: '2024-01-01T00:00:00.000Z',
    temp_c: 0,
    rh: 50,
    wind_ms: wind,
    wind_dir: 0,
    wind_chill_c: 0,
    gfs_temp_c: 2,
    risk_score: level === 'bajo' ? 20 : level === 'medio' ? 50 : 80,
    risk_level: level,
  }
}

describe('DeparturePlanner helpers', () => {
  it('agrupa horas consecutivas bajo', () => {
    const list = [
      fc('bajo'),
      fc('bajo'),
      fc('medio'),
      fc('bajo'),
      fc('bajo'),
      fc('bajo'),
    ]
    const wins = consecutiveLowWindows(list)
    expect(wins).toHaveLength(2)
    expect(wins[0]).toMatchObject({ startIndex: 0, endIndex: 1, length: 2 })
    expect(wins[1]).toMatchObject({ startIndex: 3, endIndex: 5, length: 3 })
    expect(bestLowWindow(list)?.length).toBe(3)
  })

  it('compara dos horarios', () => {
    const list = [
      fc('bajo', 2),
      fc('medio', 5),
      fc('alto', 9),
      fc('bajo', 1),
      fc('bajo', 2),
      fc('medio', 4),
    ]
    const { a, b } = compareDepartures(list, 0, 3, 3)
    expect(a.worstLevel).toBe('alto')
    expect(a.maxWind).toBe(9)
    expect(b.worstLevel).toBe('medio')
    expect(b.maxWind).toBe(4)
  })
})
