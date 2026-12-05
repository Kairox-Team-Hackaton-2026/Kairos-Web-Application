import type { GridBounds } from '@/types/domain'
import { WAYRA_COLS, WAYRA_ROWS } from '@/lib/constants'

/**
 * Wayra: fila 0 = SUR. Para canvas con norte arriba, invertir filas.
 * Devuelve la fila de canvas (0 = norte/arriba) dada la fila del modelo.
 */
export function wayraRowToCanvasRow(modelRow: number, rows = WAYRA_ROWS): number {
  return rows - 1 - modelRow
}

/**
 * GFS: fila 0 = NORTE. Canvas con norte arriba → misma fila.
 */
export function gfsRowToCanvasRow(modelRow: number): number {
  return modelRow
}

export type CellCorner = {
  row: number
  col: number
  lat: number
  lon: number
}

/** Esquinas de la celda (modelo Wayra, fila 0 = sur). */
export function wayraCellCorners(
  row: number,
  col: number,
  bounds: GridBounds,
  rows = WAYRA_ROWS,
  cols = WAYRA_COLS,
): {
  sw: { lat: number; lon: number }
  se: { lat: number; lon: number }
  nw: { lat: number; lon: number }
  ne: { lat: number; lon: number }
} {
  const dLat = (bounds.lat_max - bounds.lat_min) / rows
  const dLon = (bounds.lon_max - bounds.lon_min) / cols
  const latSouth = bounds.lat_min + row * dLat
  const latNorth = latSouth + dLat
  const lonWest = bounds.lon_min + col * dLon
  const lonEast = lonWest + dLon
  return {
    sw: { lat: latSouth, lon: lonWest },
    se: { lat: latSouth, lon: lonEast },
    nw: { lat: latNorth, lon: lonWest },
    ne: { lat: latNorth, lon: lonEast },
  }
}

/** Tras flip vertical del canvas, las esquinas del bitmap coinciden con bounds. */
export function canvasCornerAlignment(bounds: GridBounds): {
  topLeft: { lat: number; lon: number }
  topRight: { lat: number; lon: number }
  bottomLeft: { lat: number; lon: number }
  bottomRight: { lat: number; lon: number }
} {
  return {
    topLeft: { lat: bounds.lat_max, lon: bounds.lon_min },
    topRight: { lat: bounds.lat_max, lon: bounds.lon_max },
    bottomLeft: { lat: bounds.lat_min, lon: bounds.lon_min },
    bottomRight: { lat: bounds.lat_min, lon: bounds.lon_max },
  }
}

/**
 * Dibuja una matriz Wayra (fila 0 = sur) en un canvas ImageData con norte arriba.
 * Con `upsample` > 1 aplica bilineal para evitar el “pixelado” al estirar la grilla.
 */
export function paintWayraGridToImageData(
  values: number[][],
  colorAt: (v: number) => [number, number, number, number],
  rows = WAYRA_ROWS,
  cols = WAYRA_COLS,
  upsample = 1,
): ImageData {
  const factor = Math.max(1, Math.floor(upsample))
  if (factor === 1) {
    const data = new Uint8ClampedArray(rows * cols * 4)
    for (let modelRow = 0; modelRow < rows; modelRow++) {
      const canvasRow = wayraRowToCanvasRow(modelRow, rows)
      for (let col = 0; col < cols; col++) {
        const v = values[modelRow]?.[col] ?? 0
        const [r, g, b, a] = colorAt(v)
        const idx = (canvasRow * cols + col) * 4
        data[idx] = r
        data[idx + 1] = g
        data[idx + 2] = b
        data[idx + 3] = a
      }
    }
    return new ImageData(data, cols, rows)
  }

  const outW = cols * factor
  const outH = rows * factor
  const data = new Uint8ClampedArray(outW * outH * 4)

  const sampleModel = (modelRow: number, col: number): number => {
    const r = Math.min(rows - 1, Math.max(0, modelRow))
    const c = Math.min(cols - 1, Math.max(0, col))
    return values[r]?.[c] ?? 0
  }

  for (let y = 0; y < outH; y++) {
    // norte arriba en el bitmap → modelRow 0 (sur) queda abajo
    const modelY = rows - 1 - (y + 0.5) / factor
    const r0 = Math.floor(modelY)
    const r1 = r0 + 1
    const ty = modelY - r0
    for (let x = 0; x < outW; x++) {
      const modelX = (x + 0.5) / factor - 0.5
      const c0 = Math.floor(modelX)
      const c1 = c0 + 1
      const tx = modelX - c0
      const v00 = sampleModel(r0, c0)
      const v10 = sampleModel(r0, c1)
      const v01 = sampleModel(r1, c0)
      const v11 = sampleModel(r1, c1)
      const v =
        v00 * (1 - tx) * (1 - ty) +
        v10 * tx * (1 - ty) +
        v01 * (1 - tx) * ty +
        v11 * tx * ty
      const [r, g, b, a] = colorAt(v)
      const idx = (y * outW + x) * 4
      data[idx] = r
      data[idx + 1] = g
      data[idx + 2] = b
      data[idx + 3] = a
    }
  }
  return new ImageData(data, outW, outH)
}

/** Índice de celda Wayra bajo un lat/lon. */
export function latLonToWayraCell(
  lat: number,
  lon: number,
  bounds: GridBounds,
  rows = WAYRA_ROWS,
  cols = WAYRA_COLS,
): { row: number; col: number } | null {
  if (
    lat < bounds.lat_min ||
    lat > bounds.lat_max ||
    lon < bounds.lon_min ||
    lon > bounds.lon_max
  ) {
    return null
  }
  const dLat = (bounds.lat_max - bounds.lat_min) / rows
  const dLon = (bounds.lon_max - bounds.lon_min) / cols
  const row = Math.min(rows - 1, Math.floor((lat - bounds.lat_min) / dLat))
  const col = Math.min(cols - 1, Math.floor((lon - bounds.lon_min) / dLon))
  return { row, col }
}
