import { describe, expect, it } from 'vitest'
import { zonalStats } from './zonalStats'
import type { GridBounds } from '@/types/domain'

describe('zonalStats', () => {
  it('media mín máx sobre polígono de prueba', () => {
    const bounds: GridBounds = {
      lat_min: 0,
      lat_max: 2,
      lon_min: 0,
      lon_max: 2,
    }
    const grid = [
      [1, 2],
      [3, 4],
    ]
    // square covering all cells
    const ring = [
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2],
      [0, 0],
    ]
    const r = zonalStats(grid, ring, bounds, 2, 2)
    expect(r.count).toBe(4)
    expect(r.mean).toBe(2.5)
    expect(r.min).toBe(1)
    expect(r.max).toBe(4)
  })
})
