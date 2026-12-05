'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import MapView, { Marker, NavigationControl } from 'react-map-gl/maplibre'
import {
  MAP_CENTER,
  MAP_DEFAULT_ZOOM,
  OSM_DARK_STYLE,
  SATELLITE_STYLE,
  WAYRA_BOUNDS,
} from '@/lib/constants'
import { isInsideWayraBounds } from '@/lib/bounds'
import { latLonToWayraCell } from '../lib/grid'
import { canRenderMapLibre } from '../lib/webgl'
import { formatTemp, formatRh, formatWind } from '@/lib/format'
import { windSpeed } from '@/lib/units'
import { useI18n } from '@/lib/i18n'
import { useMapUrlState } from '../hooks/useMapUrlState'
import {
  useDistrictForecasts,
  useDistricts,
  useForecastHours,
  useGrid,
  useLatestRun,
  usePeaks,
} from '../hooks/useForecastData'
import { HeatLayer } from './HeatLayer'
import { DistrictLayer } from './DistrictLayer'
import { RiskPanel } from './RiskPanel'
import { DistrictRanking } from './DistrictRanking'
import { AlertsPanel, buildAlerts } from './AlertsPanel'
import { TimelineBar } from './TimelineBar'
import { CompareSlider } from './CompareSlider'
import { LayerSwitcher } from './LayerSwitcher'
import { BaseStyleSwitcher } from './BaseStyleSwitcher'
import { Legend } from './Legend'
import { CellTooltip } from './CellTooltip'
import { CanvasMap } from './CanvasMap'
import { Disclaimer } from '@/components/layout/Disclaimer'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/ErrorState'
import { getDataSource } from '@/lib/data-source'
import type { DistrictForecast, RiskLevel } from '@/types/domain'

export function OperationalMap() {
  const { content } = useI18n()
  const url = useMapUrlState()
  const { data: run, isError, refetch, isLoading } = useLatestRun()
  const hours = useForecastHours(run?.created_at)
  const hourIndex = Math.max(0, hours.findIndex((h) => h === url.hour))
  const activeIndex = url.hour && hourIndex >= 0 ? hourIndex : 0
  const validTime = hours[activeIndex]
  const { data: grid } = useGrid(validTime)
  const { data: forecasts = [] } = useDistrictForecasts(run?.id, validTime)
  const { data: districts = [] } = useDistricts()
  const { data: peaks = [] } = usePeaks()

  const [playing, setPlaying] = useState(false)
  const [speedMs, setSpeedMs] = useState(800)
  const [compareRatio, setCompareRatio] = useState(0.5)
  const [outMsg, setOutMsg] = useState(false)
  const [useGl, setUseGl] = useState(false)
  const [tip, setTip] = useState<{
    x: number
    y: number
    lat: number
    lon: number
    value: string
    elev?: number
  } | null>(null)
  const [alertSeries, setAlertSeries] = useState<DistrictForecast[][]>([])

  const nameById = useMemo(
    () => new Map(districts.map((d) => [d.id, d.name])),
    [districts],
  )

  useEffect(() => {
    // Canvas primero (siempre visible); MapLibre solo si WebGL responde.
    setUseGl(canRenderMapLibre())
  }, [])

  useEffect(() => {
    if (!run || hours.length === 0) return
    let cancelled = false
    ;(async () => {
      const sample = hours.filter((_, i) => i % 3 === 0).slice(0, 16)
      const series: DistrictForecast[][] = []
      for (const t of sample) {
        const rows = await getDataSource().getDistrictForecasts(run.id, t)
        series.push(rows)
      }
      if (!cancelled) setAlertSeries(series)
    })()
    return () => {
      cancelled = true
    }
  }, [run, hours])

  const alerts = useMemo(
    () => buildAlerts(alertSeries, nameById),
    [alertSeries, nameById],
  )

  const selectedForecast = forecasts.find((f) => f.district_id === url.district)
  const selectedDistrict = districts.find((d) => d.id === url.district)
  const selectedPeak = peaks.find((p) => p.id === url.peak)

  const panelName =
    selectedPeak?.name ?? selectedDistrict?.name ?? content.map.title
  const panelScore = selectedForecast?.risk_score ?? 40
  const panelLevel: RiskLevel = selectedForecast?.risk_level ?? 'medio'
  const spark = Array.from({ length: 24 }, (_, i) =>
    Math.max(0, Math.min(100, panelScore + Math.sin(i / 3) * 12)),
  )

  const levels: RiskLevel[] = hours.map((_, i) => {
    if (!selectedForecast)
      return i % 11 === 0 ? 'alto' : i % 4 === 0 ? 'medio' : 'bajo'
    return selectedForecast.risk_level
  })

  const setHourIndex = useCallback(
    (i: number) => {
      const h = hours[i]
      if (h) url.patch({ hour: h })
    },
    [hours, url],
  )

  const updateTipFromLonLat = useCallback(
    (lat: number, lon: number, x: number, y: number) => {
      if (!grid) {
        setTip(null)
        return
      }
      const cell = latLonToWayraCell(lat, lon, WAYRA_BOUNDS)
      if (!cell) {
        setTip(null)
        return
      }
      const { row, col } = cell
      let value = '—'
      if (url.variable === 'temp_c') {
        value = formatTemp(grid.wayra.temp_c[row]![col]!)
      } else if (url.variable === 'rh') {
        value = formatRh(grid.wayra.rh[row]![col]!)
      } else if (url.variable === 'wind') {
        value = formatWind(
          windSpeed(grid.wayra.u[row]![col]!, grid.wayra.v[row]![col]!),
        )
      } else {
        const t = grid.wayra.temp_c[row]![col]!
        const ws = windSpeed(
          grid.wayra.u[row]![col]!,
          grid.wayra.v[row]![col]!,
        )
        value = String(
          Math.round(Math.max(0, Math.min(100, (8 - t) * 6 + ws * 4))),
        )
      }
      setTip({
        x,
        y,
        lat,
        lon,
        value,
        elev: grid.dem?.[row]?.[col],
      })
    },
    [grid, url.variable],
  )

  const style = url.base === 'satellite' ? SATELLITE_STYLE : OSM_DARK_STYLE
  // En canvas, riesgo por distrito se ve mejor como capa principal
  const canvasVariable = url.variable

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <Skeleton className="h-40 w-full max-w-lg" />
      </div>
    )
  }

  if (isError || !run) {
    return (
      <ErrorState
        title={content.ui.errorTitle}
        message={content.ui.errorBody}
        retryLabel={content.ui.retry}
        onRetry={() => refetch()}
      />
    )
  }

  const overlays = (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col p-3 md:p-4">
      <div className="pointer-events-auto mx-auto">
        <BaseStyleSwitcher
          value={url.base}
          onChange={(base) => url.patch({ base })}
          layersOpen={url.layers}
          onToggleLayers={() => url.patch({ layers: !url.layers })}
        />
      </div>

      <div className="mt-3 flex min-h-0 flex-1 gap-3">
        <div className="pointer-events-auto flex w-full max-w-[280px] flex-col gap-3 self-start max-md:hidden">
          <RiskPanel
            name={panelName}
            score={panelScore}
            level={panelLevel}
            sparkline={spark}
          />
          <DistrictRanking
            forecasts={forecasts}
            districts={districts}
            selectedId={url.district}
            onSelect={(id) => url.patch({ district: id, peak: '' })}
          />
        </div>

        <div className="pointer-events-auto ml-auto flex flex-col items-end gap-3 self-start">
          <LayerSwitcher
            open={url.layers}
            variable={url.variable}
            onVariable={(variable) => url.patch({ variable })}
            opacity={url.opacity}
            onOpacity={(opacity) => url.patch({ opacity })}
            resample={url.resample}
            onResample={(resample) => url.patch({ resample })}
          />
          <AlertsPanel
            alerts={alerts}
            onView={(districtId, hour) =>
              url.patch({ district: districtId, hour, variable: 'risk' })
            }
          />
          <Legend variable={url.variable} />
          <button
            type="button"
            aria-pressed={url.compare}
            className="rounded-xl border border-panel-border bg-panel px-3 py-1.5 text-xs"
            onClick={() => url.patch({ compare: !url.compare })}
          >
            {content.map.compare.toggle}
          </button>
        </div>
      </div>

      <div className="pointer-events-auto mx-auto mt-auto flex w-full max-w-4xl flex-col items-center gap-2 pb-2">
        {url.compare ? <CompareSlider onRatioChange={setCompareRatio} /> : null}
        <TimelineBar
          hours={hours}
          levels={levels}
          index={activeIndex}
          onIndexChange={setHourIndex}
          playing={playing}
          onPlayingChange={setPlaying}
          range={url.range}
          onRangeChange={(range) => url.patch({ range })}
          speedMs={speedMs}
          onSpeedChange={setSpeedMs}
        />
        <p className="label-meta text-center">{content.map.districtAttribution}</p>
        <div className="md:hidden">
          <Disclaimer />
        </div>
      </div>
    </div>
  )

  return (
    <div className="relative h-full w-full">
      {useGl ? (
        <MapView
          mapStyle={style}
          initialViewState={{
            longitude: MAP_CENTER[0],
            latitude: MAP_CENTER[1],
            zoom: MAP_DEFAULT_ZOOM,
          }}
          style={{ width: '100%', height: '100%' }}
          attributionControl={{ compact: true }}
          onError={() => setUseGl(false)}
          onClick={(e) => {
            const { lat, lng } = e.lngLat
            if (!isInsideWayraBounds(lat, lng)) {
              setOutMsg(true)
              setTimeout(() => setOutMsg(false), 2500)
              return
            }
            setOutMsg(false)
          }}
          onMouseMove={(e) => {
            updateTipFromLonLat(e.lngLat.lat, e.lngLat.lng, e.point.x, e.point.y)
          }}
          onMouseLeave={() => setTip(null)}
        >
          <NavigationControl position="bottom-right" />
          <HeatLayer
            grid={grid}
            variable={url.variable}
            opacity={
              url.compare ? Math.round(url.opacity * compareRatio) : url.opacity
            }
            resample={url.resample}
            visible={url.variable !== 'risk'}
          />
          <DistrictLayer
            forecasts={forecasts}
            selectedId={url.district}
            visible={url.variable === 'risk' || Boolean(url.district)}
            mode={url.variable === 'risk' ? 'choropleth' : 'outline'}
            onSelect={(id) => url.patch({ district: id, peak: '' })}
          />
          {peaks.map((p) => (
            <Marker
              key={p.id}
              longitude={p.lon}
              latitude={p.lat}
              anchor="bottom"
            >
              <button
                type="button"
                className="rounded-full bg-ink-900/90 px-2 py-1 text-[10px] text-glacier-200 ring-1 ring-glacier-400/40"
                onClick={() => url.patch({ peak: p.id, district: '' })}
              >
                {p.name}
              </button>
            </Marker>
          ))}
        </MapView>
      ) : (
        <CanvasMap
          grid={grid}
          forecasts={forecasts}
          peaks={peaks}
          variable={canvasVariable === 'risk' ? 'risk' : canvasVariable}
          opacity={url.opacity}
          base={url.base}
          selectedDistrict={url.district}
          selectedPeak={url.peak}
          onSelectDistrict={(id) => url.patch({ district: id, peak: '' })}
          onSelectPeak={(id) => url.patch({ peak: id, district: '' })}
          onHoverCell={(info) => {
            if (!info) {
              setTip(null)
              return
            }
            updateTipFromLonLat(info.lat, info.lon, info.x, info.y)
          }}
        />
      )}

      {tip ? (
        <CellTooltip
          visible
          x={tip.x}
          y={tip.y}
          lat={tip.lat}
          lon={tip.lon}
          value={tip.value}
          elev={tip.elev}
        />
      ) : null}

      {overlays}

      {outMsg ? (
        <div
          role="status"
          className="absolute left-1/2 top-20 z-30 -translate-x-1/2 rounded-2xl bg-ink-900 px-4 py-2 text-sm shadow-lg ring-1 ring-panel-border"
        >
          {content.map.outsideCoverage}
        </div>
      ) : null}
    </div>
  )
}
