import type { RiskLevel } from '@/types/domain'

export type RGBA = [number, number, number, number]

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpColor(c0: RGBA, c1: RGBA, t: number): RGBA {
  return [
    Math.round(lerp(c0[0], c1[0], t)),
    Math.round(lerp(c0[1], c1[1], t)),
    Math.round(lerp(c0[2], c1[2], t)),
    Math.round(lerp(c0[3], c1[3], t)),
  ]
}

/** Temperatura °C → color (frío→cálido). */
export function tempColor(c: number, opacity = 180): RGBA {
  const stops: { v: number; c: RGBA }[] = [
    { v: -10, c: [30, 60, 140, opacity] },
    { v: 0, c: [74, 173, 196, opacity] },
    { v: 8, c: [120, 200, 140, opacity] },
    { v: 16, c: [240, 200, 80, opacity] },
    { v: 25, c: [220, 80, 50, opacity] },
  ]
  return sampleStops(c, stops)
}

export function rhColor(rh: number, opacity = 180): RGBA {
  const t = Math.max(0, Math.min(1, rh / 100))
  return lerpColor([245, 240, 220, opacity], [40, 100, 180, opacity], t)
}

export function windColor(ms: number, opacity = 180): RGBA {
  const t = Math.max(0, Math.min(1, ms / 20))
  return lerpColor([200, 220, 230, opacity], [80, 40, 160, opacity], t)
}

export function riskColor(score: number, opacity = 160): RGBA {
  // Verde → ámbar → naranja → rojo (cloropleth tipo mapa operativo)
  const stops: { v: number; c: RGBA }[] = [
    { v: 0, c: [52, 168, 98, opacity] },
    { v: 30, c: [120, 180, 70, opacity] },
    { v: 50, c: [220, 180, 55, opacity] },
    { v: 70, c: [230, 120, 45, opacity] },
    { v: 85, c: [210, 55, 45, opacity] },
    { v: 100, c: [150, 25, 40, opacity] },
  ]
  return sampleStops(score, stops)
}

export function riskLevelColor(level: RiskLevel): string {
  switch (level) {
    case 'bajo':
      return '#2ea06e'
    case 'medio':
      return '#dcb43c'
    case 'alto':
      return '#d24632'
  }
}

function sampleStops(v: number, stops: { v: number; c: RGBA }[]): RGBA {
  if (v <= stops[0]!.v) return stops[0]!.c
  if (v >= stops[stops.length - 1]!.v) return stops[stops.length - 1]!.c
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]!
    const b = stops[i + 1]!
    if (v >= a.v && v <= b.v) {
      const t = (v - a.v) / (b.v - a.v)
      return lerpColor(a.c, b.c, t)
    }
  }
  return stops[0]!.c
}

export function rgbaCss([r, g, b, a]: RGBA): string {
  return `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`
}
