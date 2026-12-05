/** Contratos de dominio Wayra — frontera con el backend. No alterar shapes. */

export type RiskLevel = 'bajo' | 'medio' | 'alto'

export type Peak = {
  id: string
  name: string
  lat: number
  lon: number
  elevation_m: number
  zone: string
  /** Coordenadas PENDIENTE de verificar en campo. */
  coords_status: 'pending_verification'
}

export type ForecastRun = {
  id: string
  gfs_run_time: string
  created_at: string
  model_version: string
  status: 'ok' | 'pending' | 'error'
}

export type PeakForecast = {
  id: string
  run_id: string
  peak_id: string
  valid_time: string
  temp_c: number
  rh: number
  wind_ms: number
  wind_dir: number
  wind_chill_c: number
  gfs_temp_c: number
  risk_score: number
  risk_level: RiskLevel
}

export type DistrictForecast = {
  id: string
  run_id: string
  district_id: string
  valid_time: string
  temp_mean_c: number
  temp_min_c: number
  temp_max_c: number
  rh_mean: number
  wind_mean_ms: number
  wind_max_ms: number
  risk_score: number
  risk_level: RiskLevel
  coverage_pct: number
}

export type FieldReport = {
  id: string
  peak_id: string
  observed_at: string
  temp_c: number
  wind_ms: number
  notes: string
  created_at: string
}

export type ChatRole = 'user' | 'assistant' | 'system'

export type ChatMessage = {
  id: string
  session_id: string
  role: ChatRole
  content: string
  created_at: string
}

export type GridBounds = {
  lat_min: number
  lat_max: number
  lon_min: number
  lon_max: number
}

export type WayraGridBlock = {
  shape: [70, 35]
  row0: 'south'
  col0: 'west'
  temp_c: number[][]
  rh: number[][]
  u: number[][]
  v: number[][]
}

export type GfsGridBlock = {
  shape: [17, 13]
  row0: 'north'
  col0: 'west'
  lat_min: number
  lat_max: number
  lon_min: number
  lon_max: number
  temp_c: number[][]
  rh: number[][]
  u: number[][]
  v: number[][]
}

export type ForecastGridPayload = {
  valid_time: string
  bounds: GridBounds
  wayra: WayraGridBlock
  gfs: GfsGridBlock
  dem?: number[][]
}

export type ProposedActionType =
  | 'create_field_report'
  | 'open_peak'
  | 'show_on_map'

export type ProposedAction = {
  type: ProposedActionType
  label: string
  payload: Record<string, unknown>
}

export type ChatSource = {
  peak_id?: string
  district_id?: string
  valid_time: string
}

export type ChatResponse = {
  reply: string
  sources?: ChatSource[]
  proposed_action?: ProposedAction
}

export type HealthStatus = {
  status: 'ok'
  model_version: string
}

export type CreateFieldReportInput = {
  peak_id: string
  observed_at: string
  temp_c: number
  wind_ms: number
  notes: string
  /** Honeypot: debe quedar vacío. */
  website?: string
}

export type SendChatInput = {
  session_id: string
  peak_id?: string
  district_id?: string
  message: string
}

export type DistrictFeatureProps = {
  IDDIST: string
  NOMBDIST: string
  NOMBPROV?: string
  NOMBDEP?: string
}

export type MapVariable = 'temp_c' | 'rh' | 'wind' | 'risk'
export type BaseStyle = 'map' | 'satellite'
export type TimelineRange = '24h' | '48h'
