import { pointInPolygon } from '@/lib/bounds'
import type { GridBounds } from '@/types/domain'
import { WAYRA_COLS, WAYRA_ROWS } from '@/lib/constants'

export type ZonalResult = {
  mean: number
  min: number
  max: number
  count: number
}

/**
 * Estadísticas zonales de una grilla Wayra (fila 0 = sur) sobre un polígono
 * en lon/lat (anillo exterior).
 */
export function zonalStats(
  grid: number[][],
  ring: number[][],
  bounds: GridBounds,
  rows = WAYRA_ROWS,
  cols = WAYRA_COLS,
): ZonalResult {
  const dLat = (bounds.lat_max - bounds.lat_min) / rows
  const dLon = (bounds.lon_max - bounds.lon_min) / cols
  let sum = 0
  let min = Infinity
  let max = -Infinity
  let count = 0

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const lat = bounds.lat_min + (row + 0.5) * dLat
      const lon = bounds.lon_min + (col + 0.5) * dLon
      if (!pointInPolygon(lon, lat, ring)) continue
      const v = grid[row]?.[col]
      if (v === undefined || Number.isNaN(v)) continue
      sum += v
      if (v < min) min = v
      if (v > max) max = v
      count++
    }
  }

  if (count === 0) {
    return { mean: NaN, min: NaN, max: NaN, count: 0 }
  }
  return { mean: sum / count, min, max, count }
}
