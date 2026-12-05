import { PERU_UTC_OFFSET_HOURS } from './constants'

/** Convierte ISO UTC a Date en hora de Perú (UTC−5). */
export function toPeruDate(isoUtc: string): Date {
  const d = new Date(isoUtc)
  return new Date(d.getTime() + PERU_UTC_OFFSET_HOURS * 60 * 60 * 1000)
}

/** Hora local Perú HH:mm a partir de ISO UTC. */
export function formatPeruTime(isoUtc: string): string {
  const d = toPeruDate(isoUtc)
  const h = String(d.getUTCHours()).padStart(2, '0')
  const m = String(d.getUTCMinutes()).padStart(2, '0')
  return `${h}:${m}`
}

/** Fecha+hora Perú legible. */
export function formatPeruDateTime(isoUtc: string): string {
  const d = toPeruDate(isoUtc)
  const day = String(d.getUTCDate()).padStart(2, '0')
  const month = String(d.getUTCMonth() + 1).padStart(2, '0')
  const year = d.getUTCFullYear()
  return `${day}/${month}/${year} ${formatPeruTime(isoUtc)}`
}

export function formatNumber(n: number, digits = 1): string {
  return n.toLocaleString('es-PE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatTemp(c: number): string {
  return `${formatNumber(c, 1)} °C`
}

export function formatWind(ms: number): string {
  return `${formatNumber(ms, 1)} m/s`
}

export function formatRh(rh: number): string {
  return `${Math.round(rh)} %`
}

export function hoursAgoLabel(iso: string, now = new Date()): number {
  const ms = now.getTime() - new Date(iso).getTime()
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60)))
}
