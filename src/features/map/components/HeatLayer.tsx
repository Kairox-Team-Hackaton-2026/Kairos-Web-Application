'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useMap } from 'react-map-gl/maplibre'
import type { ImageSource } from 'maplibre-gl'
import type { ForecastGridPayload, MapVariable } from '@/types/domain'
import { paintWayraGridToImageData } from '../lib/grid'
import {
  rhColor,
  riskColor,
  tempColor,
  windColor,
  type RGBA,
} from '../lib/colorScales'
import { windSpeed } from '@/lib/units'
import { WAYRA_BOUNDS } from '@/lib/constants'

const SOURCE_ID = 'wayra-heat'
const LAYER_ID = 'wayra-heat-layer'

function valuesFor(
  grid: ForecastGridPayload,
  variable: MapVariable,
): number[][] {
  const w = grid.wayra
  if (variable === 'temp_c') return w.temp_c
  if (variable === 'rh') return w.rh
  if (variable === 'wind') {
    return w.u.map((row, r) => row.map((u, c) => windSpeed(u, w.v[r]![c]!)))
  }
  return w.temp_c.map((row, r) =>
    row.map((t, c) => {
      const ws = windSpeed(w.u[r]![c]!, w.v[r]![c]!)
      return Math.max(0, Math.min(100, (8 - t) * 6 + ws * 4))
    }),
  )
}

function colorFn(variable: MapVariable, opacity: number): (v: number) => RGBA {
  const a = Math.round((opacity / 100) * 200)
  if (variable === 'temp_c') return (v) => tempColor(v, a)
  if (variable === 'rh') return (v) => rhColor(v, a)
  if (variable === 'wind') return (v) => windColor(v, a)
  return (v) => riskColor(v, a)
}

export function HeatLayer({
  grid,
  variable,
  opacity,
  resample,
  visible,
}: {
  grid: ForecastGridPayload | undefined
  variable: MapVariable
  opacity: number
  resample: 'nearest' | 'linear'
  visible: boolean
}) {
  const { current: mapRef } = useMap()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const imageUrl = useMemo(() => {
    if (!grid || typeof document === 'undefined') return null
    const values = valuesFor(grid, variable)
    const imageData = paintWayraGridToImageData(
      values,
      colorFn(variable, opacity),
      undefined,
      undefined,
      resample === 'linear' ? 8 : 1,
    )
    const canvas = canvasRef.current ?? document.createElement('canvas')
    canvas.width = imageData.width
    canvas.height = imageData.height
    canvasRef.current = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.putImageData(imageData, 0, 0)
    return canvas.toDataURL('image/png')
  }, [grid, variable, opacity, resample])

  useEffect(() => {
    const map = mapRef?.getMap()
    if (!map || !imageUrl) return

    const coords: [
      [number, number],
      [number, number],
      [number, number],
      [number, number],
    ] = [
      [WAYRA_BOUNDS.lon_min, WAYRA_BOUNDS.lat_max],
      [WAYRA_BOUNDS.lon_max, WAYRA_BOUNDS.lat_max],
      [WAYRA_BOUNDS.lon_max, WAYRA_BOUNDS.lat_min],
      [WAYRA_BOUNDS.lon_min, WAYRA_BOUNDS.lat_min],
    ]

    const ensure = () => {
      if (!map.getSource(SOURCE_ID)) {
        map.addSource(SOURCE_ID, {
          type: 'image',
          url: imageUrl,
          coordinates: coords,
        })
        map.addLayer({
          id: LAYER_ID,
          type: 'raster',
          source: SOURCE_ID,
          paint: {
            'raster-opacity': 1,
            'raster-resampling': resample,
          },
        })
      } else {
        const src = map.getSource(SOURCE_ID) as ImageSource
        src.updateImage({ url: imageUrl, coordinates: coords })
        if (map.getLayer(LAYER_ID)) {
          map.setPaintProperty(LAYER_ID, 'raster-resampling', resample)
        }
      }
      if (map.getLayer(LAYER_ID)) {
        map.setLayoutProperty(
          LAYER_ID,
          'visibility',
          visible ? 'visible' : 'none',
        )
      }
    }

    if (map.isStyleLoaded()) ensure()
    else map.once('load', ensure)
  }, [mapRef, imageUrl, resample, visible])

  return null
}
