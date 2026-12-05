import { describe, expect, it } from 'vitest'
import { windDirectionFrom, windSpeed } from './units'

describe('wind U/V', () => {
  it('calcula velocidad', () => {
    expect(windSpeed(3, 4)).toBe(5)
  })

  it('dirección desde donde sopla', () => {
    // viento hacia el este (U>0) sopla desde el oeste → ~270
    expect(windDirectionFrom(5, 0)).toBeCloseTo(270, 0)
    // viento hacia el norte (V>0) sopla desde el sur → ~180
    expect(windDirectionFrom(0, 5)).toBeCloseTo(180, 0)
  })
})
