'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getDataSource } from '@/lib/data-source'
import { hourTimes } from '@/lib/data-source/mock-generators'

export function useLatestRun() {
  return useQuery({
    queryKey: ['latest-run'],
    queryFn: () => getDataSource().getLatestRun(),
  })
}

export function useForecastHours(runCreatedAt?: string) {
  return useMemo(() => {
    if (!runCreatedAt) return [] as string[]
    return hourTimes(runCreatedAt, 48)
  }, [runCreatedAt])
}

export function useGrid(validTime: string | undefined) {
  return useQuery({
    queryKey: ['grid', validTime],
    queryFn: () => getDataSource().getGrid(validTime!),
    enabled: Boolean(validTime),
  })
}

export function useDistrictForecasts(runId?: string, validTime?: string) {
  return useQuery({
    queryKey: ['district-forecasts', runId, validTime],
    queryFn: () => getDataSource().getDistrictForecasts(runId!, validTime!),
    enabled: Boolean(runId && validTime),
  })
}

export function useDistricts() {
  return useQuery({
    queryKey: ['districts'],
    queryFn: () => getDataSource().getDistricts(),
  })
}

export function usePeaks() {
  return useQuery({
    queryKey: ['peaks'],
    queryFn: () => getDataSource().getPeaks(),
  })
}

export function usePeakForecasts(peakId?: string, runId?: string) {
  return useQuery({
    queryKey: ['peak-forecasts', peakId, runId],
    queryFn: () => getDataSource().getPeakForecasts(peakId!, runId!),
    enabled: Boolean(peakId && runId),
  })
}
