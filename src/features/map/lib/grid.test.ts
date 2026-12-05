import { describe, expect, it } from 'vitest'
import {
  canvasCornerAlignment,
  wayraCellCorners,
  wayraRowToCanvasRow,
} from './grid'
import { WAYRA_BOUNDS } from '@/lib/constants'

describe('grid orientation', () => {
  it('fila 0 (sur) queda abajo en canvas', () => {
    expect(wayraRowToCanvasRow(0, 70)).toBe(69)
    expect(wayraRowToCanvasRow(69, 70)).toBe(0)
  })

  it('esquinas del canvas coinciden con bounds', () => {
    const corners = canvasCornerAlignment(WAYRA_BOUNDS)
    expect(corners.topLeft).toEqual({
      lat: WAYRA_BOUNDS.lat_max,
      lon: WAYRA_BOUNDS.lon_min,
    })
    expect(corners.bottomRight).toEqual({
      lat: WAYRA_BOUNDS.lat_min,
      lon: WAYRA_BOUNDS.lon_max,
    })
    const sw = wayraCellCorners(0, 0, WAYRA_BOUNDS)
    expect(sw.sw.lat).toBeCloseTo(WAYRA_BOUNDS.lat_min, 5)
    expect(sw.sw.lon).toBeCloseTo(WAYRA_BOUNDS.lon_min, 5)
  })
})
