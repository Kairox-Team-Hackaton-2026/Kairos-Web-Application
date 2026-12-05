# Seguridad — Wayra / Kairos Web

## Protecciones activas

1. **`scripts/security-scan.mjs`** — escanea el código (no `node_modules`) por patrones típicos de malware en configs (`eval`, `Function`, miners, reverse shells, `postinstall` peligrosos, etc.).
2. **Git hooks** (`.githooks/`) instalados con `npm run prepare`:
   - `pre-commit`: escanea archivos staged
   - `pre-push`: bloquea **force-push / rewrite** en `main`/`master` y re-escanea el árbol
3. **GitHub Actions** (`.github/workflows/security.yml`) — mismo escáner + typecheck + tests en cada PR/push
4. **Branch protection** en `main` — sin force push, sin borrar la rama (configurado vía API)

## Por qué

En hackathons a veces alguien hace `git push --force` y mete un `config.js` infectado. Estas capas no sustituyen revisión humana, pero **cortan el camino fácil**.

## Si el escáner falla

1. Lee el mensaje (`[rule-id]`)
2. Quita el código sospechoso
3. Solo si es falso positivo legítimo: documenta el porqué en el PR y ajusta el allowlist con cuidado
