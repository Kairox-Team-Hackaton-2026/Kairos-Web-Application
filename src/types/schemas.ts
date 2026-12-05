import { z } from 'zod'

export const riskLevelSchema = z.enum(['bajo', 'medio', 'alto'])

export const peakSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  lat: z.number(),
  lon: z.number(),
  elevation_m: z.number(),
  zone: z.string(),
  coords_status: z.literal('pending_verification'),
})

export const forecastRunSchema = z.object({
  id: z.string(),
  gfs_run_time: z.string(),
  created_at: z.string(),
  model_version: z.string(),
  status: z.enum(['ok', 'pending', 'error']),
})

export const peakForecastSchema = z.object({
  id: z.string(),
  run_id: z.string(),
  peak_id: z.string(),
  valid_time: z.string(),
  temp_c: z.number(),
  rh: z.number(),
  wind_ms: z.number(),
  wind_dir: z.number(),
  wind_chill_c: z.number(),
  gfs_temp_c: z.number(),
  risk_score: z.number().min(0).max(100),
  risk_level: riskLevelSchema,
})

export const districtForecastSchema = z.object({
  id: z.string(),
  run_id: z.string(),
  district_id: z.string(),
  valid_time: z.string(),
  temp_mean_c: z.number(),
  temp_min_c: z.number(),
  temp_max_c: z.number(),
  rh_mean: z.number(),
  wind_mean_ms: z.number(),
  wind_max_ms: z.number(),
  risk_score: z.number().min(0).max(100),
  risk_level: riskLevelSchema,
  coverage_pct: z.number().min(0).max(100),
})

export const fieldReportSchema = z.object({
  id: z.string(),
  peak_id: z.string(),
  observed_at: z.string(),
  temp_c: z.number(),
  wind_ms: z.number(),
  notes: z.string().max(1000),
  created_at: z.string(),
})

export const chatMessageSchema = z.object({
  id: z.string(),
  session_id: z.string(),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
  created_at: z.string(),
})

export const gridBoundsSchema = z.object({
  lat_min: z.number(),
  lat_max: z.number(),
  lon_min: z.number(),
  lon_max: z.number(),
})

function matrixSchema(rows: number, cols: number) {
  return z
    .array(z.array(z.number()).length(cols))
    .length(rows)
}

export const wayraGridBlockSchema = z.object({
  shape: z.tuple([z.literal(70), z.literal(35)]),
  row0: z.literal('south'),
  col0: z.literal('west'),
  temp_c: matrixSchema(70, 35),
  rh: matrixSchema(70, 35),
  u: matrixSchema(70, 35),
  v: matrixSchema(70, 35),
})

export const gfsGridBlockSchema = z.object({
  shape: z.tuple([z.literal(17), z.literal(13)]),
  row0: z.literal('north'),
  col0: z.literal('west'),
  lat_min: z.number(),
  lat_max: z.number(),
  lon_min: z.number(),
  lon_max: z.number(),
  temp_c: matrixSchema(17, 13),
  rh: matrixSchema(17, 13),
  u: matrixSchema(17, 13),
  v: matrixSchema(17, 13),
})

export const forecastGridPayloadSchema = z
  .object({
    valid_time: z.string(),
    bounds: gridBoundsSchema,
    wayra: wayraGridBlockSchema,
    gfs: gfsGridBlockSchema,
    dem: matrixSchema(70, 35).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.wayra.shape[0] !== 70 || val.wayra.shape[1] !== 35) {
      ctx.addIssue({
        code: 'custom',
        message: 'Wayra shape must be 70×35',
        path: ['wayra', 'shape'],
      })
    }
    if (val.gfs.shape[0] !== 17 || val.gfs.shape[1] !== 13) {
      ctx.addIssue({
        code: 'custom',
        message: 'GFS shape must be 17×13',
        path: ['gfs', 'shape'],
      })
    }
  })

export const districtFeaturePropsSchema = z.object({
  IDDIST: z.string(),
  NOMBDIST: z.string(),
  NOMBPROV: z.string().optional(),
  NOMBDEP: z.string().optional(),
})

export const createFieldReportInputSchema = z.object({
  peak_id: z.string().min(1),
  observed_at: z.string().min(1),
  temp_c: z.number().min(-40).max(40),
  wind_ms: z.number().min(0).max(80),
  notes: z.string().max(1000),
  website: z
    .string()
    .optional()
    .refine((v) => !v || v.length === 0, 'honeypot'),
})

export const chatResponseSchema = z.object({
  reply: z.string(),
  sources: z
    .array(
      z.object({
        peak_id: z.string().optional(),
        district_id: z.string().optional(),
        valid_time: z.string(),
      }),
    )
    .optional(),
  proposed_action: z
    .object({
      type: z.enum(['create_field_report', 'open_peak', 'show_on_map']),
      label: z.string(),
      payload: z.record(z.string(), z.unknown()),
    })
    .optional(),
})

export const healthStatusSchema = z.object({
  status: z.literal('ok'),
  model_version: z.string(),
})
