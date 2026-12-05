import type { GridBounds } from '@/types/domain'

/** Bounds válidos del modelo Wayra (Cordillera Blanca, Áncash). */
export const WAYRA_BOUNDS: GridBounds = {
  lat_min: -10.26,
  lat_max: -8.4,
  lon_min: -78.03,
  lon_max: -77.1,
}

export const GFS_BOUNDS = {
  lat_min: -11.25,
  lat_max: -7.25,
  lon_min: -79,
  lon_max: -76,
} as const

export const WAYRA_ROWS = 70
export const WAYRA_COLS = 35
export const GFS_ROWS = 17
export const GFS_COLS = 13

export const PERU_UTC_OFFSET_HOURS = -5

export const STALE_RUN_HOURS = 12

export const FORECAST_HOURS = 48

export const DISTRICTS_GEOJSON_URL = '/data/distritos_cordillera_blanca.geojson'

export const DISTRICT_ATTRIBUTION =
  'Límites: INEI 2007 / MINAM (referencial)'

export const DISCLAIMER_KEY = 'wayra.disclaimer'

export const LOCALE_STORAGE_KEY = 'wayra.locale'
export const THEME_STORAGE_KEY = 'wayra.theme'

export const DATA_MODE =
  (process.env.NEXT_PUBLIC_DATA_MODE as 'mock' | 'live' | undefined) ?? 'mock'

export const MOCK_ERRORS = process.env.NEXT_PUBLIC_MOCK_ERRORS === 'true'

export const MODEL_VERSION_FALLBACK = 'wayra-mock-0.1'

export const MAP_CENTER: [number, number] = [-77.56, -9.33]
export const MAP_DEFAULT_ZOOM = 8.2

export const ESRI_SATELLITE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'

/** Basemap oscuro sin API key (CARTO ahora exige clave). */
export const ESRI_DARK_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'

export const ESRI_DARK_REF_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'

const MAP_GLYPHS =
  'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf'

export const OSM_DARK_STYLE = {
  version: 8 as const,
  name: 'Wayra Dark',
  glyphs: MAP_GLYPHS,
  sources: {
    esriDark: {
      type: 'raster' as const,
      tiles: [ESRI_DARK_TILES],
      tileSize: 256,
      attribution: 'Tiles &copy; Esri — Dark Gray Canvas',
    },
    esriDarkRef: {
      type: 'raster' as const,
      tiles: [ESRI_DARK_REF_TILES],
      tileSize: 256,
      attribution: '',
    },
  },
  layers: [
    {
      id: 'esri-dark-base',
      type: 'raster' as const,
      source: 'esriDark',
      minzoom: 0,
      maxzoom: 16,
    },
    {
      id: 'esri-dark-ref',
      type: 'raster' as const,
      source: 'esriDarkRef',
      minzoom: 0,
      maxzoom: 16,
    },
  ],
}

export const SATELLITE_STYLE = {
  version: 8 as const,
  name: 'Wayra Satellite',
  glyphs: MAP_GLYPHS,
  sources: {
    esri: {
      type: 'raster' as const,
      tiles: [ESRI_SATELLITE_TILES],
      tileSize: 256,
      attribution:
        'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics',
    },
  },
  layers: [
    {
      id: 'esri-sat',
      type: 'raster' as const,
      source: 'esri',
      minzoom: 0,
      maxzoom: 20,
    },
  ],
}
