import { describe, expect, it } from 'vitest'
import { forecastGridPayloadSchema } from './schemas'
import { generateGrid } from '@/lib/data-source/mock-generators'

describe('Zod grid schemas', () => {
  it('acepta grilla mock 70×35 / 17×13', () => {
    const grid = generateGrid('2024-07-02T12:00:00.000Z')
    expect(() => forecastGridPayloadSchema.parse(grid)).not.toThrow()
  })

  it('rechaza Wayra que no sea 70×35', () => {
    const grid = generateGrid('2024-07-02T12:00:00.000Z')
    const bad = {
      ...grid,
      wayra: {
        ...grid.wayra,
        shape: [10, 10] as unknown as [70, 35],
        temp_c: [[1]],
        rh: [[1]],
        u: [[1]],
        v: [[1]],
      },
    }
    expect(forecastGridPayloadSchema.safeParse(bad).success).toBe(false)
  })
})
