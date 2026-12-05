import {
  FORECAST_HOURS,
  GFS_BOUNDS,
  GFS_COLS,
  GFS_ROWS,
  MODEL_VERSION_FALLBACK,
  WAYRA_BOUNDS,
  WAYRA_COLS,
  WAYRA_ROWS,
} from '@/lib/constants'
import { windChillC, windDirectionFrom, windSpeed } from '@/lib/units'
import type {
  DistrictForecast,
  ForecastGridPayload,
  ForecastRun,
  Peak,
  PeakForecast,
  RiskLevel,
} from '@/types/domain'

function hash(n: number): number {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function makeMatrix(rows: number, cols: number, fn: (r: number, c: number) => number) {
  const out: number[][] = []
  for (let r = 0; r < rows; r++) {
    const row: number[] = []
    for (let c = 0; c < cols; c++) row.push(fn(r, c))
    out.push(row)
  }
  return out
}

/** DEM sintético (fila 0 = sur), metros. */
export function syntheticDem(): number[][] {
  return makeMatrix(WAYRA_ROWS, WAYRA_COLS, (r, c) => {
    const y = r / (WAYRA_ROWS - 1)
    const x = c / (WAYRA_COLS - 1)
    const ridge = Math.exp(-Math.pow((x - 0.45) * 3.2, 2)) * (1 - Math.abs(y - 0.5) * 1.4)
    return 1200 + ridge * 4200 + hash(r * 100 + c) * 180
  })
}

const DEM = syntheticDem()

export function getSyntheticDem(): number[][] {
  return DEM
}

function peruHourFromIso(iso: string): number {
  const d = new Date(iso)
  return (d.getUTCHours() - 5 + 24) % 24
}

/** Ciclo diario: mín ~6 a.m., máx ~2 p.m. hora Perú. */
function diurnalTemp(hourPeru: number): number {
  const phase = ((hourPeru - 6) / 24) * 2 * Math.PI
  return 4 + 7 * Math.sin(phase - Math.PI / 2)
}

export function generateGrid(validTime: string): ForecastGridPayload {
  const hour = peruHourFromIso(validTime)
  const base = diurnalTemp(hour)

  const temp_c = makeMatrix(WAYRA_ROWS, WAYRA_COLS, (r, c) => {
    const elev = DEM[r]![c]!
    const lapse = -4 * (elev / 1000)
    return base + lapse + (hash(r + c + hour) - 0.5) * 1.2
  })

  const rh = makeMatrix(WAYRA_ROWS, WAYRA_COLS, (r, c) => {
    const t = temp_c[r]![c]!
    return Math.max(15, Math.min(100, 85 - t * 1.8 + hash(r * c + hour) * 10))
  })

  const u = makeMatrix(WAYRA_ROWS, WAYRA_COLS, (r, c) => {
    return -1.5 + hash(r * 3 + c + hour) * 4 + Math.sin(c / 8) * 1.2
  })

  const v = makeMatrix(WAYRA_ROWS, WAYRA_COLS, (r, c) => {
    return 0.5 + hash(c * 5 + r + hour) * 3 - Math.cos(r / 10) * 0.8
  })

  // GFS: promediar bloques Wayra → 17×13 (orientación norte arriba)
  const gfsTemp = makeMatrix(GFS_ROWS, GFS_COLS, () => 0)
  const gfsRh = makeMatrix(GFS_ROWS, GFS_COLS, () => 0)
  const gfsU = makeMatrix(GFS_ROWS, GFS_COLS, () => 0)
  const gfsV = makeMatrix(GFS_ROWS, GFS_COLS, () => 0)
  const counts = makeMatrix(GFS_ROWS, GFS_COLS, () => 0)

  for (let r = 0; r < WAYRA_ROWS; r++) {
    for (let c = 0; c < WAYRA_COLS; c++) {
      const lat =
        WAYRA_BOUNDS.lat_min +
        ((r + 0.5) / WAYRA_ROWS) * (WAYRA_BOUNDS.lat_max - WAYRA_BOUNDS.lat_min)
      const lon =
        WAYRA_BOUNDS.lon_min +
        ((c + 0.5) / WAYRA_COLS) * (WAYRA_BOUNDS.lon_max - WAYRA_BOUNDS.lon_min)
      // GFS fila 0 = norte
      const gr = Math.min(
        GFS_ROWS - 1,
        Math.floor(
          ((GFS_BOUNDS.lat_max - lat) / (GFS_BOUNDS.lat_max - GFS_BOUNDS.lat_min)) *
            GFS_ROWS,
        ),
      )
      const gc = Math.min(
        GFS_COLS - 1,
        Math.floor(
          ((lon - GFS_BOUNDS.lon_min) / (GFS_BOUNDS.lon_max - GFS_BOUNDS.lon_min)) *
            GFS_COLS,
        ),
      )
      gfsTemp[gr]![gc]! += temp_c[r]![c]!
      gfsRh[gr]![gc]! += rh[r]![c]!
      gfsU[gr]![gc]! += u[r]![c]!
      gfsV[gr]![gc]! += v[r]![c]!
      counts[gr]![gc]! += 1
    }
  }

  for (let r = 0; r < GFS_ROWS; r++) {
    for (let c = 0; c < GFS_COLS; c++) {
      const n = counts[r]![c]! || 1
      gfsTemp[r]![c]! /= n
      gfsRh[r]![c]! /= n
      gfsU[r]![c]! /= n
      gfsV[r]![c]! /= n
      if (counts[r]![c]! === 0) {
        gfsTemp[r]![c]! = base
        gfsRh[r]![c]! = 60
      }
    }
  }

  return {
    valid_time: validTime,
    bounds: { ...WAYRA_BOUNDS },
    wayra: {
      shape: [70, 35],
      row0: 'south',
      col0: 'west',
      temp_c,
      rh,
      u,
      v,
    },
    gfs: {
      shape: [17, 13],
      row0: 'north',
      col0: 'west',
      ...GFS_BOUNDS,
      temp_c: gfsTemp,
      rh: gfsRh,
      u: gfsU,
      v: gfsV,
    },
    dem: DEM,
  }
}

export function scoreToLevel(score: number): RiskLevel {
  if (score >= 65) return 'alto'
  if (score >= 40) return 'medio'
  return 'bajo'
}

/** Riesgo pre-etiquetado a partir de T/viento/RH (solo para mock). */
export function prelabeledRisk(
  tempC: number,
  windMs: number,
  rh: number,
  salt = 0,
): {
  risk_score: number
  risk_level: RiskLevel
} {
  const cold = Math.max(0, 8 - tempC) * 6
  const wind = windMs * 4
  const humid = Math.max(0, rh - 70) * 0.4
  // Spread visual para demo: mezcla física + variación por distrito
  const spread = (hash(Math.round(salt * 17 + tempC * 10 + windMs * 5)) - 0.35) * 70
  const score = Math.max(
    8,
    Math.min(100, Math.round(cold + wind + humid + spread)),
  )
  return { risk_score: score, risk_level: scoreToLevel(score) }
}

export const MOCK_PEAKS: Peak[] = [
  {
    id: 'huascaran-norte',
    name: 'Huascarán Norte',
    lat: -9.121,
    lon: -77.619,
    elevation_m: 6655,
    zone: 'Cordillera Blanca',
    coords_status: 'pending_verification',
  },
  {
    id: 'huascaran-sur',
    name: 'Huascarán Sur',
    lat: -9.152,
    lon: -77.605,
    elevation_m: 6768,
    zone: 'Cordillera Blanca',
    coords_status: 'pending_verification',
  },
  {
    id: 'alpamayo',
    name: 'Alpamayo',
    lat: -8.879,
    lon: -77.653,
    elevation_m: 5947,
    zone: 'Cordillera Blanca',
    coords_status: 'pending_verification',
  },
  {
    id: 'chopicalqui',
    name: 'Chopicalqui',
    lat: -9.086,
    lon: -77.574,
    elevation_m: 6354,
    zone: 'Cordillera Blanca',
    coords_status: 'pending_verification',
  },
  {
    id: 'tocllaraju',
    name: 'Tocllaraju',
    lat: -9.347,
    lon: -77.397,
    elevation_m: 6032,
    zone: 'Cordillera Blanca',
    coords_status: 'pending_verification',
  },
  {
    id: 'ishinca',
    name: 'Ishinca',
    lat: -9.375,
    lon: -77.403,
    elevation_m: 5530,
    zone: 'Cordillera Blanca',
    coords_status: 'pending_verification',
  },
]

export function buildRun(now = new Date()): ForecastRun {
  const created = new Date(now)
  created.setMinutes(0, 0, 0)
  const gfs = new Date(created.getTime() - 3 * 60 * 60 * 1000)
  return {
    id: `run-${created.toISOString()}`,
    gfs_run_time: gfs.toISOString(),
    created_at: created.toISOString(),
    model_version: MODEL_VERSION_FALLBACK,
    status: 'ok',
  }
}

export function hourTimes(runCreated: string, hours = FORECAST_HOURS): string[] {
  const start = new Date(runCreated)
  const out: string[] = []
  for (let i = 0; i < hours; i++) {
    out.push(new Date(start.getTime() + i * 3600_000).toISOString())
  }
  return out
}

export function peakForecastsFor(
  peak: Peak,
  runId: string,
  times: string[],
): PeakForecast[] {
  return times.map((valid_time, i) => {
    const grid = generateGrid(valid_time)
    const elev = peak.elevation_m
    const hour = peruHourFromIso(valid_time)
    const base = diurnalTemp(hour) - 4 * (elev / 1000)
    const u = -1 + hash(i + elev) * 3
    const v = 1 + hash(i * 2 + elev) * 2
    const wind_ms = windSpeed(u, v)
    const temp_c = base + (hash(i) - 0.5)
    const rh = Math.max(20, Math.min(100, 80 - temp_c * 1.5))
    const risk = prelabeledRisk(temp_c, wind_ms, rh)
    const gfsCell = grid.gfs.temp_c[8]?.[6] ?? temp_c + 3
    return {
      id: `pf-${peak.id}-${i}`,
      run_id: runId,
      peak_id: peak.id,
      valid_time,
      temp_c: Number(temp_c.toFixed(2)),
      rh: Number(rh.toFixed(1)),
      wind_ms: Number(wind_ms.toFixed(2)),
      wind_dir: Number(windDirectionFrom(u, v).toFixed(0)),
      wind_chill_c: Number(windChillC(temp_c, wind_ms).toFixed(2)),
      gfs_temp_c: Number(gfsCell.toFixed(2)),
      ...risk,
    }
  })
}

export function districtForecastFor(
  districtId: string,
  runId: string,
  validTime: string,
  coveragePct: number,
): DistrictForecast {
  const h = peruHourFromIso(validTime)
  const seed = districtId.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0)
  const temp_mean_c = diurnalTemp(h) - 2 + (hash(seed + h) - 0.5) * 4
  const wind_mean_ms = 2 + hash(seed * 2 + h) * 6
  const rh_mean = 55 + hash(seed + h * 3) * 35
  const risk = prelabeledRisk(temp_mean_c, wind_mean_ms, rh_mean, seed)
  return {
    id: `df-${districtId}-${validTime}`,
    run_id: runId,
    district_id: districtId,
    valid_time: validTime,
    temp_mean_c: Number(temp_mean_c.toFixed(2)),
    temp_min_c: Number((temp_mean_c - 3).toFixed(2)),
    temp_max_c: Number((temp_mean_c + 4).toFixed(2)),
    rh_mean: Number(rh_mean.toFixed(1)),
    wind_mean_ms: Number(wind_mean_ms.toFixed(2)),
    wind_max_ms: Number((wind_mean_ms + 2).toFixed(2)),
    coverage_pct: coveragePct,
    ...risk,
  }
}
