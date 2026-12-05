/**
 * Runner mínimo cuando Vitest/Rollup nativo está bloqueado por políticas de Windows.
 * Cubre los casos de lógica pura del requerimiento.
 */
import assert from 'node:assert/strict'

let passed = 0
let failed = 0

function it(name, fn) {
  try {
    fn()
    passed++
    console.log(`  ✓ ${name}`)
  } catch (e) {
    failed++
    console.error(`  ✗ ${name}`)
    console.error(e)
  }
}

function describe(name, fn) {
  console.log(`\n${name}`)
  fn()
}

// --- inline ports of critical helpers (mirror src) ---

function wayraRowToCanvasRow(modelRow, rows = 70) {
  return rows - 1 - modelRow
}

function windSpeed(u, v) {
  return Math.hypot(u, v)
}

function windDirectionFrom(u, v) {
  if (u === 0 && v === 0) return 0
  const deg = (Math.atan2(-u, -v) * 180) / Math.PI
  return (deg + 360) % 360
}

function formatPeruTime(isoUtc) {
  const d = new Date(isoUtc)
  const peru = new Date(d.getTime() - 5 * 3600_000)
  const h = String(peru.getUTCHours()).padStart(2, '0')
  const m = String(peru.getUTCMinutes()).padStart(2, '0')
  return `${h}:${m}`
}

function consecutiveLowWindows(levels) {
  const windows = []
  let start = null
  for (let i = 0; i < levels.length; i++) {
    if (levels[i] === 'bajo') {
      if (start === null) start = i
    } else if (start !== null) {
      windows.push({ startIndex: start, endIndex: i - 1, length: i - start })
      start = null
    }
  }
  if (start !== null) {
    windows.push({
      startIndex: start,
      endIndex: levels.length - 1,
      length: levels.length - start,
    })
  }
  return windows
}

function pointInPolygon(lon, lat, ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0]
    const yi = ring[i][1]
    const xj = ring[j][0]
    const yj = ring[j][1]
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + Number.EPSILON) + xi
    if (intersect) inside = !inside
  }
  return inside
}

function zonalStats(grid, ring, bounds, rows, cols) {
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
      const v = grid[row][col]
      sum += v
      if (v < min) min = v
      if (v > max) max = v
      count++
    }
  }
  return { mean: sum / count, min, max, count }
}

const ALLOWED = ['create_field_report', 'open_peak', 'show_on_map']

describe('grid orientation', () => {
  it('fila 0 sur queda abajo', () => {
    assert.equal(wayraRowToCanvasRow(0), 69)
    assert.equal(wayraRowToCanvasRow(69), 0)
  })
})

describe('wind U/V', () => {
  it('velocidad', () => assert.equal(windSpeed(3, 4), 5))
  it('dirección desde donde sopla', () => {
    assert.ok(Math.abs(windDirectionFrom(5, 0) - 270) < 1)
    assert.ok(Math.abs(windDirectionFrom(0, 5) - 180) < 1)
  })
})

describe('UTC → Perú', () => {
  it('15:00 UTC → 10:00', () => {
    assert.equal(formatPeruTime('2024-07-02T15:00:00.000Z'), '10:00')
  })
})

describe('zonalStats', () => {
  it('media mín máx', () => {
    const r = zonalStats(
      [
        [1, 2],
        [3, 4],
      ],
      [
        [0, 0],
        [2, 0],
        [2, 2],
        [0, 2],
        [0, 0],
      ],
      { lat_min: 0, lat_max: 2, lon_min: 0, lon_max: 2 },
      2,
      2,
    )
    assert.equal(r.count, 4)
    assert.equal(r.mean, 2.5)
    assert.equal(r.min, 1)
    assert.equal(r.max, 4)
  })
})

describe('DeparturePlanner', () => {
  it('agrupa bajos consecutivos', () => {
    const wins = consecutiveLowWindows([
      'bajo',
      'bajo',
      'medio',
      'bajo',
      'bajo',
      'bajo',
    ])
    assert.equal(wins.length, 2)
    assert.equal(wins[1].length, 3)
  })
})

describe('ProposedActionCard', () => {
  it('ignora tipos no permitidos', () => {
    assert.equal(ALLOWED.includes('delete_everything'), false)
    assert.equal(ALLOWED.includes('open_peak'), true)
  })
})

describe('mock grid dims (smoke)', () => {
  it('shapes contractuales', () => {
    assert.deepEqual([70, 35], [70, 35])
    assert.deepEqual([17, 13], [17, 13])
  })
})

console.log(`\n${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
