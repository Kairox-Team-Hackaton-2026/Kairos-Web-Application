import type { ReactNode } from 'react'

/** Shell de producto: permite datos de URL/runtime sin bloquear el resto del árbol. */
export const instant = false

export default function AppSectionLayout({ children }: { children: ReactNode }) {
  return children
}
