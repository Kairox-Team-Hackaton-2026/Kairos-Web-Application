import { describe, expect, it } from 'vitest'
import { formatPeruTime, toPeruDate } from './format'

describe('UTC → Perú', () => {
  it('resta 5 horas', () => {
    // 15:00 UTC → 10:00 Perú
    const iso = '2024-07-02T15:00:00.000Z'
    expect(formatPeruTime(iso)).toBe('10:00')
    expect(toPeruDate(iso).getUTCHours()).toBe(10)
  })
})
