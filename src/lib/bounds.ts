import { WAYRA_BOUNDS } from './constants'
import type { GridBounds } from '@/types/domain'

export function isInsideWayraBounds(lat: number, lon: number): boolean {
  return (
    lat >= WAYRA_BOUNDS.lat_min &&
    lat <= WAYRA_BOUNDS.lat_max &&
    lon >= WAYRA_BOUNDS.lon_min &&
    lon <= WAYRA_BOUNDS.lon_max
  )
}

export function boundsToLngLatBounds(b: GridBounds): [[number, number], [number, number]] {
  return [
    [b.lon_min, b.lat_min],
    [b.lon_max, b.lat_max],
  ]
}

export function pointInPolygon(
  lon: number,
  lat: number,
  ring: number[][],
): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i]![0]!
    const yi = ring[i]![1]!
    const xj = ring[j]![0]!
    const yj = ring[j]![1]!
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + Number.EPSILON) + xi
    if (intersect) inside = !inside
  }
  return inside
}
