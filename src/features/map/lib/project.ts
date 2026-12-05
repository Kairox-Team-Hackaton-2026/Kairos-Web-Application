import type { GridBounds } from '@/types/domain'

export type Point = { x: number; y: number }

/** Proyección equirectangular simple acotada a los bounds Wayra. */
export function project(
  lon: number,
  lat: number,
  bounds: GridBounds,
  width: number,
  height: number,
  pad = 24,
): Point {
  const w = width - pad * 2
  const h = height - pad * 2
  const x =
    pad +
    ((lon - bounds.lon_min) / (bounds.lon_max - bounds.lon_min)) * w
  const y =
    pad +
    ((bounds.lat_max - lat) / (bounds.lat_max - bounds.lat_min)) * h
  return { x, y }
}

export function unproject(
  x: number,
  y: number,
  bounds: GridBounds,
  width: number,
  height: number,
  pad = 24,
): { lon: number; lat: number } {
  const w = width - pad * 2
  const h = height - pad * 2
  const lon = bounds.lon_min + ((x - pad) / w) * (bounds.lon_max - bounds.lon_min)
  const lat = bounds.lat_max - ((y - pad) / h) * (bounds.lat_max - bounds.lat_min)
  return { lon, lat }
}
