'use client'

import { useCallback, useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import type { BaseStyle, MapVariable, TimelineRange } from '@/types/domain'

export function useMapUrlState() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const state = useMemo(
    () => ({
      variable: (params.get('var') as MapVariable) || 'risk',
      base: (params.get('base') as BaseStyle) || 'satellite',
      hour: params.get('hour') ?? '',
      district: params.get('district') ?? '',
      peak: params.get('peak') ?? '',
      layers: params.get('layers') === '1',
      compare: params.get('compare') === '1',
      opacity: Number(params.get('opacity') ?? '70'),
      resample: (params.get('resample') as 'nearest' | 'linear') || 'nearest',
      range: (params.get('range') as TimelineRange) || '48h',
    }),
    [params],
  )

  const patch = useCallback(
    (next: Partial<typeof state>) => {
      const sp = new URLSearchParams(params.toString())
      const map: Record<string, string | boolean | number | undefined> = {
        var: next.variable ?? state.variable,
        base: next.base ?? state.base,
        hour: next.hour !== undefined ? next.hour : state.hour,
        district: next.district !== undefined ? next.district : state.district,
        peak: next.peak !== undefined ? next.peak : state.peak,
        layers: next.layers ?? state.layers,
        compare: next.compare ?? state.compare,
        opacity: next.opacity ?? state.opacity,
        resample: next.resample ?? state.resample,
        range: next.range ?? state.range,
      }
      Object.entries(map).forEach(([k, v]) => {
        if (v === '' || v === false || v === undefined) sp.delete(k)
        else if (typeof v === 'boolean') sp.set(k, v ? '1' : '0')
        else sp.set(k, String(v))
      })
      // clean defaults
      if (sp.get('var') === 'risk') sp.delete('var')
      if (sp.get('base') === 'satellite') sp.delete('base')
      if (sp.get('opacity') === '70') sp.delete('opacity')
      if (sp.get('resample') === 'nearest') sp.delete('resample')
      if (sp.get('range') === '48h') sp.delete('range')
      if (sp.get('layers') === '0') sp.delete('layers')
      if (sp.get('compare') === '0') sp.delete('compare')
      router.replace(`${pathname}?${sp.toString()}`, { scroll: false })
    },
    [params, pathname, router, state],
  )

  return { ...state, patch }
}
