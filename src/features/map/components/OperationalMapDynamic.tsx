'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/Skeleton'

export const OperationalMapDynamic = dynamic(
  () =>
    import('./OperationalMap').then((m) => m.OperationalMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center">
        <Skeleton className="h-48 w-full max-w-xl" />
      </div>
    ),
  },
)
