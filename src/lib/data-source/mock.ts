import { DISTRICTS_GEOJSON_URL, MOCK_ERRORS } from '@/lib/constants'
import { districtFeaturePropsSchema } from '@/types/schemas'
import type {
  ChatMessage,
  ChatResponse,
  CreateFieldReportInput,
  DistrictForecast,
  FieldReport,
  ForecastGridPayload,
  ForecastRun,
  HealthStatus,
  Peak,
  PeakForecast,
  SendChatInput,
} from '@/types/domain'
import type { DataSource, DistrictMeta } from './types'
import {
  MOCK_PEAKS,
  buildRun,
  districtForecastFor,
  generateGrid,
  hourTimes,
  peakForecastsFor,
} from './mock-generators'

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

async function simulateLatency(): Promise<void> {
  const ms = 300 + Math.random() * 500
  await delay(ms)
  if (MOCK_ERRORS && Math.random() < 0.05) {
    throw new Error('Error simulado del modo demo. Reintenta.')
  }
}

let sessionIdMemory: string | null = null
let cachedRun: ForecastRun | null = null
let cachedTimes: string[] | null = null
const gridCache = new Map<string, ForecastGridPayload>()
const reports: FieldReport[] = []
const chatBySession = new Map<string, ChatMessage[]>()
let districtsCache: DistrictMeta[] | null = null

function ensureRun(): ForecastRun {
  if (!cachedRun) {
    cachedRun = buildRun()
    cachedTimes = hourTimes(cachedRun.created_at)
  }
  return cachedRun
}

function ensureTimes(): string[] {
  ensureRun()
  return cachedTimes!
}

function seedReports() {
  if (reports.length > 0) return
  const samples: Omit<FieldReport, 'id' | 'created_at'>[] = [
    {
      peak_id: 'huascaran-norte',
      observed_at: new Date(Date.now() - 36e5).toISOString(),
      temp_c: -8.2,
      wind_ms: 9.1,
      notes: 'Viento fuerte en la arista. Datos de ejemplo.',
    },
    {
      peak_id: 'alpamayo',
      observed_at: new Date(Date.now() - 5 * 36e5).toISOString(),
      temp_c: -5.4,
      wind_ms: 4.2,
      notes: 'Cielo claro al amanecer. Datos de ejemplo.',
    },
    {
      peak_id: 'chopicalqui',
      observed_at: new Date(Date.now() - 10 * 36e5).toISOString(),
      temp_c: -6.0,
      wind_ms: 6.5,
      notes: 'Nubes bajas en el valle. Datos de ejemplo.',
    },
    {
      peak_id: 'ishinca',
      observed_at: new Date(Date.now() - 2 * 36e5).toISOString(),
      temp_c: -2.1,
      wind_ms: 3.0,
      notes: 'Buena visibilidad. Datos de ejemplo.',
    },
    {
      peak_id: 'tocllaraju',
      observed_at: new Date(Date.now() - 8 * 36e5).toISOString(),
      temp_c: -7.5,
      wind_ms: 11.0,
      notes: 'Ráfagas en la pala. Datos de ejemplo.',
    },
    {
      peak_id: 'huascaran-sur',
      observed_at: new Date(Date.now() - 12 * 36e5).toISOString(),
      temp_c: -10.0,
      wind_ms: 7.8,
      notes: 'Frío intenso. Datos de ejemplo.',
    },
    {
      peak_id: 'alpamayo',
      observed_at: new Date(Date.now() - 20 * 36e5).toISOString(),
      temp_c: -4.0,
      wind_ms: 2.5,
      notes: 'Condiciones estables. Datos de ejemplo.',
    },
    {
      peak_id: 'ishinca',
      observed_at: new Date(Date.now() - 28 * 36e5).toISOString(),
      temp_c: -1.5,
      wind_ms: 5.2,
      notes: 'Viento moderado. Datos de ejemplo.',
    },
  ]
  samples.forEach((s, i) => {
    reports.push({
      ...s,
      id: `fr-seed-${i}`,
      created_at: new Date(Date.now() - i * 3600_000).toISOString(),
    })
  })
}

function seedChat(sessionId: string) {
  if (chatBySession.has(sessionId)) return
  const now = Date.now()
  chatBySession.set(sessionId, [
    {
      id: 'msg-1',
      session_id: sessionId,
      role: 'assistant',
      content:
        'Soy el asistente de Wayra. Pregunta por una cima o un horario de salida. Respuesta de ejemplo (modo mock).',
      created_at: new Date(now - 600_000).toISOString(),
    },
    {
      id: 'msg-2',
      session_id: sessionId,
      role: 'user',
      content: '¿Cómo está Alpamayo mañana temprano?',
      created_at: new Date(now - 500_000).toISOString(),
    },
    {
      id: 'msg-3',
      session_id: sessionId,
      role: 'assistant',
      content:
        'En el pronóstico de ejemplo, Alpamayo muestra frío y viento moderado en la madrugada. Revisa el planificador de salida. Respuesta de ejemplo (modo mock).',
      created_at: new Date(now - 400_000).toISOString(),
    },
    {
      id: 'msg-4',
      session_id: sessionId,
      role: 'assistant',
      content:
        'Puedes registrar un reporte de campo si estuviste en la ruta. Respuesta de ejemplo (modo mock).',
      created_at: new Date(now - 300_000).toISOString(),
    },
  ])
}

async function loadDistricts(): Promise<DistrictMeta[]> {
  if (districtsCache) return districtsCache
  const res = await fetch(DISTRICTS_GEOJSON_URL)
  if (!res.ok) throw new Error('No se pudieron cargar los distritos')
  const geo = (await res.json()) as {
    features: { properties: Record<string, unknown> }[]
  }
  districtsCache = geo.features.map((f) => {
    const props = districtFeaturePropsSchema.parse(f.properties)
    return {
      id: props.IDDIST,
      name: props.NOMBDIST,
      province: props.NOMBPROV,
      department: props.NOMBDEP,
    }
  })
  return districtsCache
}

function coverageForDistrict(id: string): number {
  const n = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  // ~15 % sin cobertura (<30 %)
  if (n % 7 === 0) return 18 + (n % 10)
  return 45 + (n % 50)
}

export function getAnonymousSessionId(): string {
  if (!sessionIdMemory) {
    sessionIdMemory =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `sess-${Date.now()}`
  }
  return sessionIdMemory
}

export const mockDataSource: DataSource = {
  async getPeaks() {
    await simulateLatency()
    return MOCK_PEAKS
  },

  async getDistricts() {
    await simulateLatency()
    return loadDistricts()
  },

  async getLatestRun() {
    await simulateLatency()
    return ensureRun()
  },

  async getPeakForecasts(peakId, runId) {
    await simulateLatency()
    const peak = MOCK_PEAKS.find((p) => p.id === peakId)
    if (!peak) return []
    return peakForecastsFor(peak, runId, ensureTimes())
  },

  async getDistrictForecasts(runId, validTime) {
    await simulateLatency()
    const districts = await loadDistricts()
    return districts.map((d) => {
      const cov = coverageForDistrict(d.id)
      if (cov < 30) {
        return {
          ...districtForecastFor(d.id, runId, validTime, cov),
          risk_score: 0,
          risk_level: 'bajo' as const,
          // UI must treat coverage < 30 as sin cobertura
        }
      }
      return districtForecastFor(d.id, runId, validTime, cov)
    })
  },

  async getGrid(validTime) {
    await simulateLatency()
    const cached = gridCache.get(validTime)
    if (cached) return cached
    const grid = generateGrid(validTime)
    gridCache.set(validTime, grid)
    return grid
  },

  async getFieldReports(peakId) {
    await simulateLatency()
    seedReports()
    if (!peakId) return [...reports]
    return reports.filter((r) => r.peak_id === peakId)
  },

  async createFieldReport(input: CreateFieldReportInput) {
    await simulateLatency()
    if (input.website && input.website.length > 0) {
      throw new Error('Solicitud rechazada')
    }
    seedReports()
    const report: FieldReport = {
      id: `fr-${crypto.randomUUID()}`,
      peak_id: input.peak_id,
      observed_at: input.observed_at,
      temp_c: input.temp_c,
      wind_ms: input.wind_ms,
      notes: input.notes.slice(0, 1000),
      created_at: new Date().toISOString(),
    }
    reports.unshift(report)
    return report
  },

  async getChatHistory(sessionId) {
    await simulateLatency()
    seedChat(sessionId)
    return [...(chatBySession.get(sessionId) ?? [])]
  },

  async sendChatMessage(input: SendChatInput): Promise<ChatResponse> {
    await simulateLatency()
    seedChat(input.session_id)
    const run = ensureRun()
    const times = ensureTimes()
    const peak =
      MOCK_PEAKS.find((p) => p.id === input.peak_id) ?? MOCK_PEAKS[0]!
    const forecasts = peakForecastsFor(peak, run.id, times)
    const next = forecasts[6] ?? forecasts[0]!
    const history = chatBySession.get(input.session_id) ?? []
    const userMsg: ChatMessage = {
      id: `msg-${crypto.randomUUID()}`,
      session_id: input.session_id,
      role: 'user',
      content: input.message.slice(0, 2000),
      created_at: new Date().toISOString(),
    }
    history.push(userMsg)

    const reply =
      `Respuesta de ejemplo (modo mock). Para ${peak.name}: ` +
      `a las ${next.valid_time} el modelo indica ${next.temp_c.toFixed(1)} °C, ` +
      `viento ${next.wind_ms.toFixed(1)} m/s, humedad ${next.rh.toFixed(0)} %, ` +
      `índice de riesgo ${next.risk_score}/100 (${next.risk_level}). ` +
      `Estos números salen del mock, no de un LLM.`

    const assistantMsg: ChatMessage = {
      id: `msg-${crypto.randomUUID()}`,
      session_id: input.session_id,
      role: 'assistant',
      content: reply,
      created_at: new Date().toISOString(),
    }
    history.push(assistantMsg)
    chatBySession.set(input.session_id, history)

    const lower = input.message.toLowerCase()
    let proposed_action: ChatResponse['proposed_action']
    if (lower.includes('reporte') || lower.includes('campo')) {
      proposed_action = {
        type: 'create_field_report',
        label: 'Registrar reporte de campo',
        payload: {
          peak_id: peak.id,
          temp_c: next.temp_c,
          wind_ms: next.wind_ms,
        },
      }
    } else if (lower.includes('mapa') || lower.includes('mostrar')) {
      proposed_action = {
        type: 'show_on_map',
        label: 'Ver en el mapa',
        payload: { peak_id: peak.id },
      }
    } else {
      proposed_action = {
        type: 'open_peak',
        label: `Abrir ${peak.name}`,
        payload: { peak_id: peak.id },
      }
    }

    return {
      reply,
      sources: [{ peak_id: peak.id, valid_time: next.valid_time }],
      proposed_action,
    }
  },

  async getHealth(): Promise<HealthStatus> {
    await simulateLatency()
    return { status: 'ok', model_version: ensureRun().model_version }
  },
}

export type { Peak, DistrictForecast, ForecastGridPayload }
