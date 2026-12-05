import type {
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
  ChatMessage,
} from '@/types/domain'
import type { DataSource, DistrictMeta } from './types'

/**
 * Stub tipado para Supabase + FastAPI.
 * TODO: implementar cuando NEXT_PUBLIC_DATA_MODE=live.
 * No inicializa Supabase aquí.
 */
function notImplemented(method: string): never {
  throw new Error(
    `DataSource live: ${method} no implementado. Configura NEXT_PUBLIC_API_URL y completa live.ts.`,
  )
}

export const liveDataSource: DataSource = {
  getPeaks(): Promise<Peak[]> {
    return notImplemented('getPeaks')
  },
  getDistricts(): Promise<DistrictMeta[]> {
    return notImplemented('getDistricts')
  },
  getLatestRun(): Promise<ForecastRun> {
    return notImplemented('getLatestRun')
  },
  getPeakForecasts(_peakId: string, _runId: string): Promise<PeakForecast[]> {
    return notImplemented('getPeakForecasts')
  },
  getDistrictForecasts(
    _runId: string,
    _validTime: string,
  ): Promise<DistrictForecast[]> {
    return notImplemented('getDistrictForecasts')
  },
  getGrid(_validTime: string): Promise<ForecastGridPayload> {
    return notImplemented('getGrid')
  },
  getFieldReports(_peakId?: string): Promise<FieldReport[]> {
    return notImplemented('getFieldReports')
  },
  createFieldReport(_input: CreateFieldReportInput): Promise<FieldReport> {
    return notImplemented('createFieldReport')
  },
  getChatHistory(_sessionId: string): Promise<ChatMessage[]> {
    return notImplemented('getChatHistory')
  },
  sendChatMessage(_input: SendChatInput): Promise<ChatResponse> {
    return notImplemented('sendChatMessage')
  },
  getHealth(): Promise<HealthStatus> {
    return notImplemented('getHealth')
  },
}
