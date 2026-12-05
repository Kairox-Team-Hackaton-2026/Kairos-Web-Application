export type WebGLSupport = 'webgl2' | 'webgl1' | 'none'

/** Detecta soporte WebGL sin dejar el contexto colgado. */
export function detectWebGLSupport(): WebGLSupport {
  if (typeof document === 'undefined') return 'none'
  try {
    const canvas = document.createElement('canvas')
    const gl2 = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
    })
    if (gl2) {
      const lose = gl2.getExtension('WEBGL_lose_context')
      lose?.loseContext()
      return 'webgl2'
    }
    const gl1 =
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl', {
        failIfMajorPerformanceCaveat: false,
      })
    if (gl1 && 'getExtension' in gl1) {
      const lose = (
        gl1 as WebGLRenderingContext
      ).getExtension('WEBGL_lose_context')
      lose?.loseContext()
      return 'webgl1'
    }
  } catch {
    return 'none'
  }
  return 'none'
}

export function canRenderMapLibre(): boolean {
  return detectWebGLSupport() !== 'none'
}
