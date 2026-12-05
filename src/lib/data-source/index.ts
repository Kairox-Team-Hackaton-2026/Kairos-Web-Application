import { DATA_MODE } from '@/lib/constants'
import { liveDataSource } from './live'
import { mockDataSource } from './mock'
import type { DataSource } from './types'

let singleton: DataSource | null = null

export function getDataSource(): DataSource {
  if (!singleton) {
    singleton = DATA_MODE === 'live' ? liveDataSource : mockDataSource
  }
  return singleton
}

export type { DataSource, DistrictMeta } from './types'
export { getAnonymousSessionId } from './mock'
