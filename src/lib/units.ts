/** Kelvin → °C */
export function kelvinToC(k: number): number {
  return k - 273.15
}

/** °C → Kelvin */
export function cToKelvin(c: number): number {
  return c + 273.15
}

/** Velocidad del viento a partir de componentes U/V (m/s). */
export function windSpeed(u: number, v: number): number {
  return Math.hypot(u, v)
}

/**
 * Dirección meteorológica: de dónde sopla el viento, en grados.
 * 0 = norte, 90 = este, 180 = sur, 270 = oeste.
 * U positivo = hacia el este; V positivo = hacia el norte.
 */
export function windDirectionFrom(u: number, v: number): number {
  if (u === 0 && v === 0) return 0
  const deg = (Math.atan2(-u, -v) * 180) / Math.PI
  return (deg + 360) % 360
}

/** Sensación térmica simplificada (wind chill) en °C. */
export function windChillC(tempC: number, windMs: number): number {
  const windKmh = windMs * 3.6
  if (tempC > 10 || windKmh < 4.8) return tempC
  return (
    13.12 +
    0.6215 * tempC -
    11.37 * Math.pow(windKmh, 0.16) +
    0.3965 * tempC * Math.pow(windKmh, 0.16)
  )
}

export function formatWindDir(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
  const idx = Math.round(deg / 45) % 8
  return dirs[idx] ?? 'N'
}
