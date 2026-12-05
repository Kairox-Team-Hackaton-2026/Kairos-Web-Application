import { beforeEach, describe, expect, it, vi } from 'vitest'
import { generateGrid } from './mock-generators'

describe('mock generators', () => {
  it('genera grillas con dimensiones correctas', () => {
    const g = generateGrid('2024-07-02T00:00:00.000Z')
    expect(g.wayra.shape).toEqual([70, 35])
    expect(g.wayra.temp_c).toHaveLength(70)
    expect(g.wayra.temp_c[0]).toHaveLength(35)
    expect(g.gfs.shape).toEqual([17, 13])
    expect(g.gfs.temp_c).toHaveLength(17)
    expect(g.gfs.temp_c[0]).toHaveLength(13)
    expect(g.wayra.row0).toBe('south')
    expect(g.gfs.row0).toBe('north')
  })
})

describe('getDataSource factory', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('elige mock por defecto', async () => {
    vi.stubEnv('NEXT_PUBLIC_DATA_MODE', 'mock')
    const { getDataSource } = await import('./index')
    const ds = getDataSource()
    const health = await ds.getHealth()
    expect(health.status).toBe('ok')
  })
})
