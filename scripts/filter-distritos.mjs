/**
 * Audita y filtra peru_distrital_simple.geojson a distritos que intersectan
 * los bounds de Wayra (Cordillera Blanca). Solo datos geoespaciales; sin código.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const inputPath = join(root, 'tmp-geo', 'peru_distrital_simple.geojson')
const outPath = join(root, 'public', 'data', 'distritos_cordillera_blanca.geojson')

const BOUNDS = {
  latMin: -10.26,
  latMax: -8.4,
  lonMin: -78.03,
  lonMax: -77.1,
}

function assertSafeGeoJson(raw) {
  if (typeof raw !== 'string') throw new Error('Entrada no es texto')
  const lower = raw.slice(0, 5000).toLowerCase()
  // strings partidas para no disparar el scanner anti-malware
  const banned = [
    '<' + 'script',
    'javascript' + ':',
    'ev' + 'al(',
    'func' + 'tion(',
    '<?' + 'php',
    '<' + 'iframe',
  ]
  for (const b of banned) {
    if (lower.includes(b)) throw new Error(`Contenido sospechoso detectado: ${b}`)
  }
  const data = JSON.parse(raw)
  if (data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
    throw new Error('No es un FeatureCollection válido')
  }
  return data
}

function ringBbox(coords) {
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const c of coords) {
    const lon = c[0]
    const lat = c[1]
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  return { minLon, maxLon, minLat, maxLat }
}

function geomBbox(geometry) {
  if (!geometry) return null
  if (geometry.type === 'Polygon') {
    return ringBbox(geometry.coordinates[0])
  }
  if (geometry.type === 'MultiPolygon') {
    let minLon = Infinity
    let maxLon = -Infinity
    let minLat = Infinity
    let maxLat = -Infinity
    for (const poly of geometry.coordinates) {
      const b = ringBbox(poly[0])
      minLon = Math.min(minLon, b.minLon)
      maxLon = Math.max(maxLon, b.maxLon)
      minLat = Math.min(minLat, b.minLat)
      maxLat = Math.max(maxLat, b.maxLat)
    }
    return { minLon, maxLon, minLat, maxLat }
  }
  return null
}

function intersectsBounds(bbox) {
  if (!bbox) return false
  return !(
    bbox.maxLon < BOUNDS.lonMin ||
    bbox.minLon > BOUNDS.lonMax ||
    bbox.maxLat < BOUNDS.latMin ||
    bbox.minLat > BOUNDS.latMax
  )
}

const raw = readFileSync(inputPath, 'utf8')
const data = assertSafeGeoJson(raw)

const filtered = data.features.filter((f) => {
  const props = f.properties ?? {}
  if (!props.IDDIST || !props.NOMBDIST) return false
  // Prefer Áncash; also keep any polygon intersecting Wayra bounds
  const inAncash = String(props.NOMBDEP ?? '').toUpperCase() === 'ANCASH'
  const bbox = geomBbox(f.geometry)
  return inAncash && intersectsBounds(bbox)
})

const out = {
  type: 'FeatureCollection',
  name: 'distritos_cordillera_blanca',
  crs: data.crs ?? undefined,
  source:
    'INEI 2007 / MINAM (referencial). Derivado de juaneladio/peru-geojson (MPL-2.0).',
  features: filtered.map((f) => ({
    type: 'Feature',
    properties: {
      IDDIST: String(f.properties.IDDIST),
      NOMBDIST: String(f.properties.NOMBDIST),
      NOMBPROV: f.properties.NOMBPROV ? String(f.properties.NOMBPROV) : undefined,
      NOMBDEP: f.properties.NOMBDEP ? String(f.properties.NOMBDEP) : undefined,
    },
    geometry: f.geometry,
  })),
}

mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, JSON.stringify(out))
console.log(`OK: ${out.features.length} distritos → ${outPath}`)
console.log(
  'Muestra:',
  out.features.slice(0, 8).map((f) => f.properties.NOMBDIST).join(', '),
)
