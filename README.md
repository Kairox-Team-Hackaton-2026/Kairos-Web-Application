# Wayra

Aplicación web de pronóstico andino a 3 km para la Cordillera Blanca (Áncash). Convierte el GFS (~27 km) en mapas Wayra útiles para andinistas y guías.

Producto de **Kairox**. *Wayra* significa viento en quechua.

> Información orientativa. No reemplaza el criterio de un guía ni los avisos oficiales.

## Stack

- Next.js App Router + React 19 + TypeScript strict
- Tailwind CSS 4 (tokens `ink` / `glacier`)
- MapLibre GL + `react-map-gl/maplibre`
- TanStack Query, Zod, Recharts, Framer Motion, cmdk

## Inicio rápido

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) → redirige a `/app`.

## Scripts

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Desarrollo |
| `npm run build` | Build producción |
| `npm run start` | Servir build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run test` | Vitest (o fallback si Rollup nativo está bloqueado) |
| `npm run test:unit` | Suite mínima de lógica pura (sin Rollup) |
| `npm run format` | Prettier |
| `npm run filter-distritos` | Regenerar GeoJSON filtrado |

## Variables de entorno

Ver [`.env.example`](.env.example):

- `NEXT_PUBLIC_DATA_MODE` = `mock` (default) \| `live`
- `NEXT_PUBLIC_MOCK_ERRORS` = `true` para forzar ~5 % de errores en mock
- `NEXT_PUBLIC_API_URL` — solo para modo live (stub)

## Modo mock → live

1. Componentes y hooks solo usan `getDataSource()` (`src/lib/data-source`).
2. En mock: grillas procedurales 70×35 / 17×13, cimas de ejemplo, chat con plantillas.
3. En live: completar `src/lib/data-source/live.ts` (Supabase + FastAPI). **No** inicializar Supabase en mock.
4. Cambiar `NEXT_PUBLIC_DATA_MODE=live` y desplegar.

## Mapa y datos territoriales

- Bounds válidos: lat −10.26…−8.40, lon −78.03…−77.10.
- Distritos: `public/data/distritos_cordillera_blanca.geojson`, filtrado desde [juaneladio/peru-geojson](https://github.com/juaneladio/peru-geojson) (MPL-2.0). Atribución: INEI 2007 / MINAM (referencial).
- Auditoría: el repo fuente solo contiene GeoJSON/README/LICENSE; el script `scripts/filter-distritos.mjs` rechaza contenido no JSON y filtra Áncash ∩ bounds Wayra.

`sample_submission.csv` es formato de envío Kaggle del modelo; **no** se carga en el frontend.

## i18n y tema

- Idiomas: Español (default), Runasimi (quechua), English — selector no nativo.
- Tema oscuro (default) / claro — toggle en la barra superior.

## Despliegue (Vercel)

1. Conectar el repo.
2. Build: `npm run build`.
3. Env: `NEXT_PUBLIC_DATA_MODE=mock` (o `live` + API).
4. Dominio de la landing: enlazar desde wayra-landing al URL de esta app.

## Checklist de entregables

- [ ] Métricas reales del modelo (hoy: `PENDIENTE` en `/app/modelo`)
- [ ] URLs de Supabase y API en live
- [ ] Coordenadas de cimas verificadas en campo
- [ ] Fuente y año de límites distritales: INEI 2007 / MINAM
- [ ] Atribuciones del mapa (CARTO / Esri) visibles
- [ ] Link a la landing Wayra

## Estructura

```
src/
  app/app/          # Mapa, Cumbres, Campo, Asistente, Modelo
  components/       # Shell + UI
  features/         # map, peaks, reports, assistant, model-info
  lib/data-source/  # mock | live
  data/locales/     # es, qu, en
```
