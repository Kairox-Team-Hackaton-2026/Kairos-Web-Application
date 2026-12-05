'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import {
  DISTRICTS_GEOJSON_URL,
  ESRI_DARK_REF_TILES,
  ESRI_DARK_TILES,
  ESRI_SATELLITE_TILES,
  MAP_CENTER,
  WAYRA_BOUNDS,
} from '@/lib/constants'
import { paintWayraGridToImageData } from '../lib/grid'
import {
  fitBounds,
  projectMercator,
  tileUrl,
  unprojectMercator,
  viewportFromCenter,
  type Viewport,
} from '../lib/mercator'
import {
  rhColor,
  riskColor,
  riskLevelColor,
  rgbaCss,
  tempColor,
  windColor,
} from '../lib/colorScales'
import { windSpeed } from '@/lib/units'
import type {
  BaseStyle,
  DistrictForecast,
  ForecastGridPayload,
  MapVariable,
  Peak,
} from '@/types/domain'

const MIN_ZOOM = 6
const MAX_ZOOM = 14

type Props = {
  grid?: ForecastGridPayload
  forecasts: DistrictForecast[]
  peaks: Peak[]
  variable: MapVariable
  opacity: number
  base?: BaseStyle
  selectedDistrict: string
  selectedPeak: string
  onSelectDistrict: (id: string) => void
  onSelectPeak: (id: string) => void
  onHoverCell?: (info: {
    lat: number
    lon: number
    x: number
    y: number
  } | null) => void
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

export function CanvasMap({
  grid,
  forecasts,
  peaks,
  variable,
  opacity,
  base = 'map',
  selectedDistrict,
  selectedPeak,
  onSelectDistrict,
  onSelectPeak,
  onHoverCell,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const geoRef = useRef<FeatureCollection | null>(null)
  const tileCache = useRef(new Map<string, HTMLImageElement | null>())
  const dragRef = useRef<{
    x: number
    y: number
    lon: number
    lat: number
    moved: boolean
  } | null>(null)
  const [geoReady, setGeoReady] = useState(0)
  const [tilesTick, setTilesTick] = useState(0)
  const [size, setSize] = useState({ w: 800, h: 600 })
  const [view, setView] = useState({
    lon: MAP_CENTER[0],
    lat: MAP_CENTER[1],
    zoom: 8.2,
  })
  const [dragging, setDragging] = useState(false)
  const fittedRef = useRef(false)

  const forecastById = useMemo(
    () => new Map(forecasts.map((f) => [f.district_id, f])),
    [forecasts],
  )

  const vp: Viewport = useMemo(
    () => viewportFromCenter(view.lon, view.lat, view.zoom, size.w, size.h),
    [view, size],
  )

  useEffect(() => {
    let cancelled = false
    fetch(DISTRICTS_GEOJSON_URL)
      .then((r) => r.json())
      .then((g: FeatureCollection) => {
        if (!cancelled) {
          geoRef.current = g
          setGeoReady((n) => n + 1)
        }
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0]?.contentRect
      if (!cr) return
      const w = Math.max(320, Math.floor(cr.width))
      const h = Math.max(320, Math.floor(cr.height))
      setSize({ w, h })
      if (!fittedRef.current && w > 320 && h > 320) {
        fittedRef.current = true
        setView(
          fitBounds(
            WAYRA_BOUNDS.lon_min,
            WAYRA_BOUNDS.lat_min,
            WAYRA_BOUNDS.lon_max,
            WAYRA_BOUNDS.lat_max,
            w,
            h,
            48,
          ),
        )
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    const templates =
      base === 'satellite'
        ? [ESRI_SATELLITE_TILES]
        : [ESRI_DARK_TILES, ESRI_DARK_REF_TILES]
    const z = Math.min(16, Math.max(0, Math.floor(vp.zoom)))
    const worldLeft = (0 - vp.offsetX) / vp.scale
    const worldTop = (0 - vp.offsetY) / vp.scale
    const worldRight = (size.w - vp.offsetX) / vp.scale
    const worldBottom = (size.h - vp.offsetY) / vp.scale
    // tiles viven en el zoom entero; convertir mundo del zoom continuo
    const scaleZ = 2 ** (z - vp.zoom)
    const x0 = Math.floor((worldLeft * scaleZ) / 256) - 1
    const x1 = Math.ceil((worldRight * scaleZ) / 256) + 1
    const y0 = Math.floor((worldTop * scaleZ) / 256) - 1
    const y1 = Math.ceil((worldBottom * scaleZ) / 256) + 1
    let pending = 0

    for (const template of templates) {
      for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
          if (x < 0 || y < 0) continue
          const key = `${template}|${z}/${x}/${y}`
          if (tileCache.current.has(key)) continue
          pending += 1
          void loadImage(tileUrl(template, z, x, y)).then((img) => {
            tileCache.current.set(key, img)
            if (!cancelled) setTilesTick((n) => n + 1)
          })
        }
      }
    }
    if (pending === 0) setTilesTick((n) => n + 1)
    return () => {
      cancelled = true
    }
  }, [vp, base, size.w, size.h])

  const zoomAt = useCallback((clientX: number, clientY: number, delta: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    setView((prev) => {
      const cur = viewportFromCenter(prev.lon, prev.lat, prev.zoom, size.w, size.h)
      const under = unprojectMercator(x, y, cur)
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev.zoom + delta))
      const next = viewportFromCenter(under.lon, under.lat, nextZoom, size.w, size.h)
      // mantener el punto bajo el cursor
      const still = unprojectMercator(x, y, next)
      return {
        zoom: nextZoom,
        lon: prev.lon + (under.lon - still.lon),
        lat: prev.lat + (under.lat - still.lat),
      }
    })
  }, [size.h, size.w])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? -0.35 : 0.35)
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  const drawTiles = useCallback(
    (ctx: CanvasRenderingContext2D, viewport: Viewport) => {
      const z = Math.min(16, Math.max(0, Math.floor(viewport.zoom)))
      const scaleZ = 2 ** (z - viewport.zoom)
      const worldLeft = (0 - viewport.offsetX) / viewport.scale
      const worldTop = (0 - viewport.offsetY) / viewport.scale
      const worldRight = (viewport.width - viewport.offsetX) / viewport.scale
      const worldBottom = (viewport.height - viewport.offsetY) / viewport.scale
      const x0 = Math.floor((worldLeft * scaleZ) / 256) - 1
      const x1 = Math.ceil((worldRight * scaleZ) / 256) + 1
      const y0 = Math.floor((worldTop * scaleZ) / 256) - 1
      const y1 = Math.ceil((worldBottom * scaleZ) / 256) + 1
      const templates =
        base === 'satellite'
          ? [ESRI_SATELLITE_TILES]
          : [ESRI_DARK_TILES, ESRI_DARK_REF_TILES]

      let drawn = 0
      for (const template of templates) {
        for (let x = x0; x <= x1; x++) {
          for (let y = y0; y <= y1; y++) {
            const key = `${template}|${z}/${x}/${y}`
            const img = tileCache.current.get(key)
            if (!img) continue
            const worldX0 = (x * 256) / scaleZ
            const worldY0 = (y * 256) / scaleZ
            const px = worldX0 * viewport.scale + viewport.offsetX
            const py = worldY0 * viewport.scale + viewport.offsetY
            const sw = (256 / scaleZ) * viewport.scale
            ctx.drawImage(img, px, py, sw, sw)
            drawn += 1
          }
        }
      }
      if (drawn === 0) {
        ctx.fillStyle = '#0d1116'
        ctx.fillRect(0, 0, viewport.width, viewport.height)
      } else {
        ctx.fillStyle =
          base === 'satellite' ? 'rgba(5,8,12,0.06)' : 'rgba(5,8,12,0.1)'
        ctx.fillRect(0, 0, viewport.width, viewport.height)
      }
    },
    [base],
  )

  const drawHeat = useCallback(
    (ctx: CanvasRenderingContext2D, viewport: Viewport) => {
      if (!grid || variable === 'risk') return
      const values =
        variable === 'temp_c'
          ? grid.wayra.temp_c
          : variable === 'rh'
            ? grid.wayra.rh
            : grid.wayra.u.map((row, r) =>
                row.map((u, c) => windSpeed(u, grid.wayra.v[r]![c]!)),
              )
      const a = Math.round((opacity / 100) * 100)
      const colorAt =
        variable === 'temp_c'
          ? (v: number) => tempColor(v, a)
          : variable === 'rh'
            ? (v: number) => rhColor(v, a)
            : (v: number) => windColor(v, a)
      const img = paintWayraGridToImageData(
        values,
        colorAt,
        undefined,
        undefined,
        8,
      )
      const off = document.createElement('canvas')
      off.width = img.width
      off.height = img.height
      const offCtx = off.getContext('2d')
      if (!offCtx) return
      offCtx.putImageData(img, 0, 0)

      const tl = projectMercator(
        WAYRA_BOUNDS.lon_min,
        WAYRA_BOUNDS.lat_max,
        viewport,
      )
      const br = projectMercator(
        WAYRA_BOUNDS.lon_max,
        WAYRA_BOUNDS.lat_min,
        viewport,
      )
      const w = br.x - tl.x
      const h = br.y - tl.y
      if (w < 4 || h < 4) return

      ctx.save()
      // máscara suave: evita el “panel” rectangular duro
      const feather = Math.min(28, w * 0.08, h * 0.08)
      ctx.beginPath()
      ctx.roundRect(tl.x, tl.y, w, h, feather)
      ctx.clip()
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.globalAlpha = 0.55
      ctx.drawImage(off, tl.x, tl.y, w, h)
      ctx.restore()

      // borde sutil del dominio del modelo
      ctx.strokeStyle = 'rgba(126,200,217,0.35)'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])
      ctx.strokeRect(tl.x, tl.y, w, h)
      ctx.setLineDash([])
    },
    [grid, opacity, variable],
  )

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { w, h } = size
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    ctx.fillStyle = '#0a0c0f'
    ctx.fillRect(0, 0, w, h)
    drawTiles(ctx, vp)
    drawHeat(ctx, vp)

    type LabelSlot = {
      x: number
      y: number
      w: number
      h: number
      priority: number
      kind: 'district' | 'peak'
      draw: () => void
    }
    const slots: LabelSlot[] = []
    const placed: { x: number; y: number; w: number; h: number }[] = []
    const overlaps = (
      a: { x: number; y: number; w: number; h: number },
      b: { x: number; y: number; w: number; h: number },
      pad = 6,
    ) =>
      !(
        a.x + a.w + pad < b.x ||
        b.x + b.w + pad < a.x ||
        a.y + a.h + pad < b.y ||
        b.y + b.h + pad < a.y
      )

    const geo = geoRef.current
    if (geo) {
      const showRiskFill = variable === 'risk'
      for (const f of geo.features) {
        const id = String(f.properties?.IDDIST ?? '')
        const fc = forecastById.get(id)
        const noCov = !fc || fc.coverage_pct < 30
        const selected = selectedDistrict === id
        // sombreado semitransparente (el mapa se lee debajo)
        const fill = showRiskFill
          ? noCov
            ? 'rgba(90,95,100,0.22)'
            : rgbaCss(riskColor(fc!.risk_score, selected ? 145 : 115))
          : selected
            ? 'rgba(126,200,217,0.16)'
            : 'rgba(255,255,255,0.02)'
        const geom = f.geometry as Polygon | MultiPolygon
        const polys =
          geom.type === 'Polygon'
            ? [geom.coordinates]
            : geom.type === 'MultiPolygon'
              ? geom.coordinates
              : []

        let minX = Infinity
        let minY = Infinity
        let maxX = -Infinity
        let maxY = -Infinity
        for (const poly of polys) {
          ctx.beginPath()
          poly[0]!.forEach((c, i) => {
            const p = projectMercator(c[0]!, c[1]!, vp)
            minX = Math.min(minX, p.x)
            minY = Math.min(minY, p.y)
            maxX = Math.max(maxX, p.x)
            maxY = Math.max(maxY, p.y)
            if (i === 0) ctx.moveTo(p.x, p.y)
            else ctx.lineTo(p.x, p.y)
          })
          ctx.closePath()
          ctx.fillStyle = fill
          ctx.fill()
          ctx.strokeStyle = selected
            ? '#9ad8e6'
            : showRiskFill
              ? 'rgba(255,255,255,0.32)'
              : 'rgba(255,255,255,0.16)'
          ctx.lineWidth = selected ? 2.2 : showRiskFill ? 0.85 : 0.6
          ctx.stroke()
        }

        if (fc && !noCov && showRiskFill && Number.isFinite(minX)) {
          const cx = (minX + maxX) / 2
          const cy = (minY + maxY) / 2
          if (cx < -20 || cy < -20 || cx > w + 20 || cy > h + 20) continue

          const area = (maxX - minX) * (maxY - minY)
          const name = String(f.properties?.NOMBDIST ?? '')
          const high = fc.risk_level === 'alto'
          const mid = fc.risk_level === 'medio'
          // Nombre solo si hay espacio / zoom / prioridad
          const showName =
            selected ||
            (view.zoom >= 9.2 && area > 4200) ||
            (view.zoom >= 8.6 && high && area > 2800)
          const showChip =
            selected ||
            high ||
            mid ||
            view.zoom >= 8.2 ||
            area > 5000

          if (!showChip) continue

          const short =
            name.length > 14 ? `${name.slice(0, 12)}…` : name
          ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif'
          const nameW = showName ? ctx.measureText(short).width + 12 : 0
          const boxH = showName ? 44 : high ? 34 : 22
          const boxW = Math.max(36, showName ? nameW : 36)
          const priority =
            (selected ? 1000 : 0) +
            (high ? 400 : mid ? 200 : 50) +
            area / 1000

          slots.push({
            x: cx - boxW / 2,
            y: cy - (showName ? 18 : high ? 16 : 11),
            w: boxW,
            h: boxH,
            priority,
            kind: 'district',
            draw: () => {
              const chip = high
                ? 'rgba(210,55,45,0.95)'
                : mid
                  ? 'rgba(200,150,40,0.92)'
                  : 'rgba(8,12,16,0.78)'

              if (high) {
                ctx.beginPath()
                ctx.moveTo(cx, cy - 26)
                ctx.lineTo(cx + 7, cy - 14)
                ctx.lineTo(cx - 7, cy - 14)
                ctx.closePath()
                ctx.fillStyle = '#e24a3a'
                ctx.fill()
                ctx.strokeStyle = 'rgba(255,255,255,0.95)'
                ctx.lineWidth = 1.1
                ctx.stroke()
                ctx.fillStyle = '#fff'
                ctx.font = '700 9px system-ui, sans-serif'
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.fillText('!', cx, cy - 19)
              }

              ctx.fillStyle = chip
              ctx.beginPath()
              ctx.roundRect(cx - 15, cy - 10, 30, 18, 9)
              ctx.fill()
              ctx.strokeStyle = 'rgba(255,255,255,0.4)'
              ctx.lineWidth = 1
              ctx.stroke()
              ctx.fillStyle = '#fff'
              ctx.font =
                '700 11px "Plus Jakarta Sans", system-ui, sans-serif'
              ctx.textAlign = 'center'
              ctx.textBaseline = 'middle'
              ctx.fillText(String(fc.risk_score), cx, cy)

              if (showName && short) {
                ctx.font =
                  '600 10px "Plus Jakarta Sans", system-ui, sans-serif'
                const tw = ctx.measureText(short).width
                ctx.fillStyle = 'rgba(8,10,14,0.78)'
                ctx.beginPath()
                ctx.roundRect(cx - tw / 2 - 6, cy + 12, tw + 12, 16, 6)
                ctx.fill()
                ctx.fillStyle = 'rgba(245,248,250,0.96)'
                ctx.fillText(short, cx, cy + 20)
              }
            },
          })
        }
      }
    }

    for (const p of peaks) {
      const pt = projectMercator(p.lon, p.lat, vp)
      if (pt.x < -40 || pt.y < -40 || pt.x > w + 40 || pt.y > h + 40) continue
      const active = selectedPeak === p.id
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, active ? 5 : 3.5, 0, Math.PI * 2)
      ctx.fillStyle = active ? '#4aadc4' : '#f0f9fb'
      ctx.fill()
      ctx.strokeStyle = 'rgba(5,8,12,0.85)'
      ctx.lineWidth = 1.3
      ctx.stroke()

      // etiquetas de cumbre solo con zoom o selección (anti-amontonamiento)
      if (!(active || view.zoom >= 9.5)) continue
      ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif'
      const tw = ctx.measureText(p.name).width
      slots.push({
        x: pt.x + 8,
        y: pt.y - 9,
        w: tw + 10,
        h: 18,
        priority: active ? 900 : 40,
        kind: 'peak',
        draw: () => {
          ctx.fillStyle = 'rgba(10,12,15,0.8)'
          ctx.beginPath()
          ctx.roundRect(pt.x + 8, pt.y - 9, tw + 10, 18, 8)
          ctx.fill()
          ctx.fillStyle = active ? '#9ad8e6' : '#eef2f5'
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif'
          ctx.fillText(p.name, pt.x + 13, pt.y)
        },
      })
    }

    slots
      .sort((a, b) => b.priority - a.priority)
      .forEach((slot) => {
        if (placed.some((p) => overlaps(slot, p))) return
        // fuera de pantalla
        if (
          slot.x + slot.w < 0 ||
          slot.y + slot.h < 0 ||
          slot.x > w ||
          slot.y > h
        )
          return
        placed.push(slot)
        slot.draw()
      })
  }, [
    size,
    vp,
    peaks,
    selectedDistrict,
    selectedPeak,
    forecastById,
    geoReady,
    tilesTick,
    variable,
    view.zoom,
    drawTiles,
    drawHeat,
  ])

  useEffect(() => {
    draw()
  }, [draw])

  const hitDistrict = (x: number, y: number): string | null => {
    const geo = geoRef.current
    if (!geo) return null
    const { lon, lat } = unprojectMercator(x, y, vp)
    for (const f of geo.features) {
      const id = String(f.properties?.IDDIST ?? '')
      const geom = f.geometry as Polygon | MultiPolygon
      const rings =
        geom.type === 'Polygon'
          ? [geom.coordinates[0]!]
          : geom.type === 'MultiPolygon'
            ? geom.coordinates.map((c) => c[0]!)
            : []
      for (const ring of rings) {
        let inside = false
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const xi = ring[i]![0]!
          const yi = ring[i]![1]!
          const xj = ring[j]![0]!
          const yj = ring[j]![1]!
          const intersect =
            yi > lat !== yj > lat &&
            lon < ((xj - xi) * (lat - yi)) / (yj - yi + Number.EPSILON) + xi
          if (intersect) inside = !inside
        }
        if (inside) return id
      }
    }
    return null
  }

  return (
    <div ref={wrapRef} className="absolute inset-0 bg-ink-950">
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none"
        style={{ cursor: dragging ? 'grabbing' : 'grab' }}
        role="img"
        aria-label="Mapa operativo Cordillera Blanca"
        onPointerDown={(e) => {
          dragRef.current = {
            x: e.clientX,
            y: e.clientY,
            lon: view.lon,
            lat: view.lat,
            moved: false,
          }
          setDragging(true)
          ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
        }}
        onPointerMove={(e) => {
          const drag = dragRef.current
          if (drag && e.buttons === 1) {
            const dx = e.clientX - drag.x
            const dy = e.clientY - drag.y
            if (Math.hypot(dx, dy) > 3) drag.moved = true
            const z = view.zoom
            const start = viewportFromCenter(
              drag.lon,
              drag.lat,
              z,
              size.w,
              size.h,
            )
            const p0 = unprojectMercator(size.w / 2, size.h / 2, start)
            const p1 = unprojectMercator(
              size.w / 2 - dx,
              size.h / 2 - dy,
              start,
            )
            setView({
              zoom: z,
              lon: drag.lon + (p1.lon - p0.lon),
              lat: drag.lat + (p1.lat - p0.lat),
            })
            onHoverCell?.(null)
            return
          }
          if (!onHoverCell) return
          const rect = canvasRef.current!.getBoundingClientRect()
          const x = e.clientX - rect.left
          const y = e.clientY - rect.top
          const { lon, lat } = unprojectMercator(x, y, vp)
          onHoverCell({ lat, lon, x, y })
        }}
        onPointerUp={(e) => {
          const drag = dragRef.current
          dragRef.current = null
          setDragging(false)
          if (!drag || drag.moved) return
          const rect = canvasRef.current!.getBoundingClientRect()
          const x = e.clientX - rect.left
          const y = e.clientY - rect.top
          for (const p of peaks) {
            const pt = projectMercator(p.lon, p.lat, vp)
            if (Math.hypot(pt.x - x, pt.y - y) < 14) {
              onSelectPeak(p.id)
              return
            }
          }
          const id = hitDistrict(x, y)
          if (id) onSelectDistrict(id)
        }}
        onPointerLeave={() => {
          dragRef.current = null
          setDragging(false)
          onHoverCell?.(null)
        }}
        onDoubleClick={(e) => {
          e.preventDefault()
          zoomAt(e.clientX, e.clientY, 1)
        }}
      />

      <div className="pointer-events-auto absolute bottom-24 right-3 z-20 flex flex-col overflow-hidden rounded-xl border border-panel-border bg-ink-900/90 shadow-lg md:bottom-28">
        <button
          type="button"
          className="px-3 py-2 text-sm text-glacier-100 hover:bg-ink-800"
          aria-label="Acercar"
          onClick={() =>
            zoomAt(
              (wrapRef.current?.getBoundingClientRect().left ?? 0) + size.w / 2,
              (wrapRef.current?.getBoundingClientRect().top ?? 0) + size.h / 2,
              0.6,
            )
          }
        >
          +
        </button>
        <div className="h-px bg-panel-border" />
        <button
          type="button"
          className="px-3 py-2 text-sm text-glacier-100 hover:bg-ink-800"
          aria-label="Alejar"
          onClick={() =>
            zoomAt(
              (wrapRef.current?.getBoundingClientRect().left ?? 0) + size.w / 2,
              (wrapRef.current?.getBoundingClientRect().top ?? 0) + size.h / 2,
              -0.6,
            )
          }
        >
          −
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-xl bg-ink-900/80 px-2 py-1 text-[10px] text-muted">
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: riskLevelColor('bajo') }}
        />
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: riskLevelColor('medio') }}
        />
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: riskLevelColor('alto') }}
        />
        <span className="ml-1 opacity-70">Esri · arrastra / rueda para zoom</span>
      </div>
    </div>
  )
}
