'use client'

import { useCallback, useEffect, useMemo } from 'react'
import { Layer, Source, useMap } from 'react-map-gl/maplibre'
import type { MapLayerMouseEvent, MapMouseEvent } from 'maplibre-gl'
import type { DistrictForecast } from '@/types/domain'
import { DISTRICTS_GEOJSON_URL } from '@/lib/constants'
import { riskColor, rgbaCss } from '../lib/colorScales'

const SOURCE = 'districts'
const FILL = 'districts-fill'
const LINE = 'districts-line'
const LABEL = 'districts-label'

export function DistrictLayer({
  forecasts,
  selectedId,
  onSelect,
  visible,
  mode = 'choropleth',
}: {
  forecasts: DistrictForecast[]
  selectedId: string
  onSelect: (id: string) => void
  visible: boolean
  mode?: 'choropleth' | 'outline'
}) {
  const { current: mapRef } = useMap()

  const byId = useMemo(() => {
    const m = new Map<string, DistrictForecast>()
    forecasts.forEach((f) => m.set(f.district_id, f))
    return m
  }, [forecasts])

  useEffect(() => {
    const map = mapRef?.getMap()
    if (!map) return

    forecasts.forEach((f) => {
      const noCov = f.coverage_pct < 30
      const color = noCov
        ? 'rgba(120,120,120,0.35)'
        : rgbaCss(riskColor(f.risk_score, 125))
      try {
        map.setFeatureState(
          { source: SOURCE, id: f.district_id },
          {
            risk_score: f.risk_score,
            color,
            no_coverage: noCov,
            label: noCov ? '—' : String(f.risk_score),
          },
        )
      } catch {
        /* source may not be ready */
      }
    })
  }, [forecasts, mapRef, mode])

  useEffect(() => {
    const map = mapRef?.getMap()
    if (!map) return
    const onClick = (e: MapMouseEvent) => {
      const feats = map.queryRenderedFeatures(e.point, { layers: [FILL] })
      const id = feats[0]?.properties?.IDDIST
      if (typeof id === 'string') onSelect(id)
    }
    map.on('click', FILL, onClick)
    return () => {
      map.off('click', FILL, onClick)
    }
  }, [mapRef, onSelect])

  const onHover = useCallback(
    (id: string | null) => {
      const map = mapRef?.getMap()
      if (!map) return
      map.getCanvas().style.cursor = id ? 'pointer' : ''
    },
    [mapRef],
  )

  useEffect(() => {
    const map = mapRef?.getMap()
    if (!map) return
    const enter = (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.IDDIST
      if (typeof id === 'string') {
        map.setFeatureState({ source: SOURCE, id }, { hover: true })
        onHover(id)
      }
    }
    const leave = (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.IDDIST
      if (typeof id === 'string') {
        map.setFeatureState({ source: SOURCE, id }, { hover: false })
      }
      onHover(null)
    }
    map.on('mouseenter', FILL, enter)
    map.on('mouseleave', FILL, leave)
    return () => {
      map.off('mouseenter', FILL, enter)
      map.off('mouseleave', FILL, leave)
    }
  }, [mapRef, onHover])

  useEffect(() => {
    const map = mapRef?.getMap()
    if (!map || !selectedId) return
    try {
      byId.forEach((_, id) => {
        map.setFeatureState(
          { source: SOURCE, id },
          { selected: id === selectedId },
        )
      })
    } catch {
      /* ignore */
    }
  }, [selectedId, byId, mapRef])

  if (!visible) return null

  return (
    <Source
      id={SOURCE}
      type="geojson"
      data={DISTRICTS_GEOJSON_URL}
      promoteId="IDDIST"
    >
      <Layer
        id={FILL}
        type="fill"
        paint={{
          'fill-color': [
            'case',
            ['boolean', ['feature-state', 'no_coverage'], false],
            'rgba(120,120,120,0.35)',
            [
              'coalesce',
              ['feature-state', 'color'],
              'rgba(74,173,196,0.25)',
            ],
          ],
          'fill-opacity':
            mode === 'outline'
              ? 0.08
              : [
                  'case',
                  ['boolean', ['feature-state', 'hover'], false],
                  0.72,
                  0.48,
                ],
        }}
      />
      <Layer
        id={LINE}
        type="line"
        paint={{
          'line-color': [
            'case',
            ['boolean', ['feature-state', 'selected'], false],
            '#7ec8d9',
            'rgba(255,255,255,0.55)',
          ],
          'line-width': [
            'case',
            ['boolean', ['feature-state', 'selected'], false],
            2.8,
            1.1,
          ],
        }}
      />
      {mode === 'choropleth' ? (
        <Layer
          id={LABEL}
          type="symbol"
          layout={{
            'text-field': [
              'coalesce',
              ['feature-state', 'label'],
              '',
            ],
            'text-size': 11,
            'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          }}
          paint={{
            'text-color': '#ffffff',
            'text-halo-color': 'rgba(0,0,0,0.75)',
            'text-halo-width': 1.4,
          }}
        />
      ) : null}
    </Source>
  )
}
