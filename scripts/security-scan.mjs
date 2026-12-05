#!/usr/bin/env node
/**
 * Escáner anti-malware para commits/CI.
 * Revisa archivos de app (no node_modules) en busca de patrones típicos
 * de supply-chain / configs infectados (p.ej. config.js maliciosos).
 */
import { execSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, extname } from 'node:path'

const ROOT = process.cwd()
const ARGS = new Set(process.argv.slice(2))
const STAGED_ONLY = ARGS.has('--staged')
const FAIL = []

const SKIP_DIRS = new Set([
  'node_modules',
  '.next',
  '.git',
  'coverage',
  'out',
  'build',
  'tmp-geo',
  'agent-tools',
  'dist',
])

const SCAN_EXTS = new Set([
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.tsx',
  '.jsx',
  '.json',
  '.yml',
  '.yaml',
  '.html',
  '.sh',
  '.ps1',
  '.bat',
  '.cmd',
])

/** Patrones de alto riesgo (falso positivo bajo). */
const RULES = [
  {
    id: 'eval-obfuscation',
    re: /\beval\s*\(|new\s+Function\s*\(|Function\s*\(\s*['"`]/,
    msg: 'eval / Function dinámico sospechoso',
  },
  {
    id: 'base64-exec',
    re: /atob\s*\(|Buffer\.from\([^)]*['"]base64['"]|fromCharCode\s*\(/,
    msg: 'decodificación ofuscada típica de payload',
  },
  {
    id: 'child-process-remote',
    re: /child_process|execSync\s*\(|spawnSync\s*\(|\.exec\s*\(\s*['"`][^'"`]*(curl|wget|powershell|cmd\.exe|bash -c)/i,
    msg: 'ejecución de proceso / shell remota',
  },
  {
    id: 'crypto-miner',
    re: /coinhive|cryptonight|stratum\+tcp|miner\.start|wasm_miner|webminer/i,
    msg: 'indicadores de crypto-miner',
  },
  {
    id: 'reverse-shell',
    re: /\/dev\/tcp\/|nc\s+-e\s+|bash\s+-i\s+>&|socket\.connect\s*\(/i,
    msg: 'posible reverse shell',
  },
  {
    id: 'suspicious-download',
    re: /https?:\/\/[^\s'"`]+\/(?:[a-z0-9_-]+\.(?:exe|dll|bat|ps1|vbs))\b/i,
    msg: 'descarga de binario ejecutable',
  },
  {
    id: 'env-exfil',
    re: /process\.env[\s\S]{0,80}(fetch|axios|http\.request|https\.request)/,
    msg: 'posible exfiltración de variables de entorno',
  },
  {
    id: 'postinstall-malware',
    re: /"postinstall"\s*:\s*["'][^"']*(curl|wget|node\s+-e|powershell|cmd\.exe)/i,
    msg: 'postinstall peligroso en package.json',
  },
]

const SENSITIVE_NAMES = /(?:^|\/|\\)(config|next\.config|webpack\.config|vite\.config|babel\.config)\.(js|cjs|mjs|ts)$/i

function listStaged() {
  try {
    const out = execSync('git diff --cached --name-only --diff-filter=ACMR', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    return out
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
  } catch {
    return []
  }
}

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue
    const full = join(dir, name)
    let st
    try {
      st = statSync(full)
    } catch {
      continue
    }
    if (st.isDirectory()) walk(full, acc)
    else acc.push(full)
  }
  return acc
}

function shouldScan(relPath) {
  const base = relPath.replace(/\\/g, '/')
  if (base.startsWith('node_modules/') || base.startsWith('.next/')) return false
  const ext = extname(base).toLowerCase()
  if (SCAN_EXTS.has(ext)) return true
  if (SENSITIVE_NAMES.test(base)) return true
  return false
}

function scanFile(absPath, relPath) {
  let text
  try {
    text = readFileSync(absPath, 'utf8')
  } catch {
    return
  }
  if (text.length > 1_500_000) {
    FAIL.push(`${relPath}: archivo demasiado grande para escanear (>1.5MB)`)
    return
  }

  // package.json: reglas extra
  if (relPath.replace(/\\/g, '/').endsWith('package.json')) {
    try {
      const pkg = JSON.parse(text)
      const scripts = pkg.scripts || {}
      for (const [name, cmd] of Object.entries(scripts)) {
        if (/preinstall|postinstall|install/.test(name) && /curl|wget|powershell|cmd\.exe|node\s+-e/i.test(String(cmd))) {
          FAIL.push(`${relPath}: script "${name}" sospechoso → ${cmd}`)
        }
      }
    } catch {
      /* ignore parse */
    }
  }

  for (const rule of RULES) {
    if (rule.re.test(text)) {
      // allowlist: este propio scanner y docs
      if (
        relPath.includes('security-scan') ||
        relPath.includes('SECURITY.md') ||
        relPath.includes('.githooks/')
      ) {
        continue
      }
      FAIL.push(`${relPath}: [${rule.id}] ${rule.msg}`)
    }
  }
}

function main() {
  const files = STAGED_ONLY
    ? listStaged().filter(shouldScan)
    : walk(ROOT)
        .map((f) => relative(ROOT, f))
        .filter(shouldScan)

  if (STAGED_ONLY && files.length === 0) {
    console.log('security-scan: sin archivos staged relevantes')
    process.exit(0)
  }

  for (const rel of files) {
    const abs = join(ROOT, rel)
    if (!existsSync(abs)) continue
    scanFile(abs, rel.replace(/\\/g, '/'))
  }

  if (FAIL.length) {
    console.error('\n⛔ security-scan FALLÓ — posibles indicadores de malware:\n')
    for (const line of FAIL) console.error('  •', line)
    console.error(
      '\nSi es un falso positivo, ajusta scripts/security-scan.mjs con justificación en el PR.\n',
    )
    process.exit(1)
  }

  console.log(
    `security-scan OK (${files.length} archivo${files.length === 1 ? '' : 's'})`,
  )
}

main()
