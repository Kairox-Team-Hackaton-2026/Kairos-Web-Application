/** Fuente en español para los paneles de metodología, métricas y límites. */
export const howItWorks = [
  'Wayra se entrenó con simulaciones de referencia a 3 km.',
  'En operación, recibe el pronóstico global GFS de Open-Meteo (~27 km) solo como entrada, no para reentrenar el modelo.',
  'El modelo combina el pronóstico con un modelo digital de elevación para estimar temperatura, humedad relativa y viento en una grilla de 3 km.',
  'El procesamiento ocurre en el servidor. La aplicación muestra los pronósticos ya publicados.',
] as const

/** Reemplazar solo con resultados medidos o una versión publicada. */
export const metrics = {
  modelScore: 'PENDIENTE',
  baselineScore: 'PENDIENTE',
  skillVsBaseline: 'PENDIENTE',
  inferenceMs: 'PENDIENTE',
  modelVersion: 'PENDIENTE',
} as const

export const limitations = [
  'El modelo solo tiene cobertura en la Cordillera Blanca, Áncash. Fuera de la zona no ofrece pronósticos válidos.',
  'Los pronósticos son estimaciones, no observaciones. Una celda de 3 km no representa todos los cambios a lo largo de una ruta.',
  'El modelo puede equivocarse, especialmente durante eventos meteorológicos extremos.',
  'Wayra no reemplaza los avisos de SENAMHI ni el criterio de un guía de montaña.',
  'Los límites de los distritos son referenciales.',
] as const

export const modelInfo = {
  howSteps: [
    { id: 'gfs', titleKey: 'gfsIn', body: howItWorks[1] },
    { id: 'dem', titleKey: 'demIn', body: howItWorks[2] },
    { id: 'out', titleKey: 'out', body: howItWorks[3] },
  ],
  metrics: { ...metrics, trainedOn: howItWorks[0] },
  limitations,
} as const
