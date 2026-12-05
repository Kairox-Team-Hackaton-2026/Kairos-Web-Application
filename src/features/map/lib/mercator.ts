/** Utilidades Web Mercator (EPSG:3857) para el mapa Canvas sin WebGL. */

const TILE = 256

export function lonToWorldX(lon: number, zoom: number): number {
  return ((lon + 180) / 360) * TILE * 2 ** zoom
}

export function latToWorldY(lat: number, zoom: number): number {
  const s = Math.sin((lat * Math.PI) / 180)
  const clamped = Math.min(Math.max(s, -0.9999), 0.9999)
  return (
    (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) *
    TILE *
    2 ** zoom
  )
}

export function worldXToLon(x: number, zoom: number): number {
  return (x / (TILE * 2 ** zoom)) * 360 - 180
}

export function worldYToLat(y: number, zoom: number): number {
  const n = Math.PI - (2 * Math.PI * y) / (TILE * 2 ** zoom)
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
}

export type Viewport = {
  zoom: number
  scale: number
  offsetX: number
  offsetY: number
  width: number
  height: number
}

/** Vista centrada (zoom continuo). scale=1 → 1 px de pantalla = 1 px de mundo al zoom. */
export function viewportFromCenter(
  lon: number,
  lat: number,
  zoom: number,
  width: number,
  height: number,
): Viewport {
  const wx = lonToWorldX(lon, zoom)
  const wy = latToWorldY(lat, zoom)
  return {
    zoom,
    scale: 1,
    offsetX: width / 2 - wx,
    offsetY: height / 2 - wy,
    width,
    height,
  }
}

/** Encaja bounds lon/lat en el canvas con padding. */
export function fitBounds(
  lonMin: number,
  latMin: number,
  lonMax: number,
  latMax: number,
  width: number,
  height: number,
  pad = 28,
): { lon: number; lat: number; zoom: number } {
  const lon = (lonMin + lonMax) / 2
  const lat = (latMin + latMax) / 2
  let bestZoom = 8
  for (let z = 12; z >= 5; z -= 0.25) {
    const x0 = lonToWorldX(lonMin, z)
    const x1 = lonToWorldX(lonMax, z)
    const y0 = latToWorldY(latMax, z)
    const y1 = latToWorldY(latMin, z)
    const bw = Math.abs(x1 - x0)
    const bh = Math.abs(y1 - y0)
    if (bw <= width - pad * 2 && bh <= height - pad * 2) {
      bestZoom = z
      break
    }
    bestZoom = z
  }
  return { lon, lat, zoom: bestZoom }
}

export function projectMercator(
  lon: number,
  lat: number,
  vp: Viewport,
): { x: number; y: number } {
  return {
    x: lonToWorldX(lon, vp.zoom) * vp.scale + vp.offsetX,
    y: latToWorldY(lat, vp.zoom) * vp.scale + vp.offsetY,
  }
}

export function unprojectMercator(
  x: number,
  y: number,
  vp: Viewport,
): { lon: number; lat: number } {
  const wx = (x - vp.offsetX) / vp.scale
  const wy = (y - vp.offsetY) / vp.scale
  return {
    lon: worldXToLon(wx, vp.zoom),
    lat: worldYToLat(wy, vp.zoom),
  }
}

export function tileUrl(
  template: string,
  z: number,
  x: number,
  y: number,
): string {
  return template
    .replace('{z}', String(z))
    .replace('{x}', String(x))
    .replace('{y}', String(y))
}
