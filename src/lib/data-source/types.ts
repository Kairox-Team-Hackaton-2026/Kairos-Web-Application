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

export type DistrictMeta = {
  id: string
  name: string
  province?: string
  department?: string
}

export interface DataSource {
  getPeaks(): Promise<Peak[]>
  getDistricts(): Promise<DistrictMeta[]>
  getLatestRun(): Promise<ForecastRun>
  getPeakForecasts(peakId: string, runId: string): Promise<PeakForecast[]>
  getDistrictForecasts(
    runId: string,
    validTime: string,
  ): Promise<DistrictForecast[]>
  getGrid(validTime: string): Promise<ForecastGridPayload>
  getFieldReports(peakId?: string): Promise<FieldReport[]>
  createFieldReport(input: CreateFieldReportInput): Promise<FieldReport>
  getChatHistory(sessionId: string): Promise<ChatMessage[]>
  sendChatMessage(input: SendChatInput): Promise<ChatResponse>
  getHealth(): Promise<HealthStatus>
}
