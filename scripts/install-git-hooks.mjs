#!/usr/bin/env node
/** Copia hooks a .git/hooks sin tocar git config global. */
import { copyFileSync, existsSync, mkdirSync, chmodSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const gitDir = join(root, '.git')
const hooksSrc = join(root, '.githooks')
const hooksDst = join(gitDir, 'hooks')

if (!existsSync(gitDir)) {
  console.log('install-git-hooks: no hay .git, se omite')
  process.exit(0)
}
if (!existsSync(hooksSrc)) {
  console.log('install-git-hooks: falta .githooks')
  process.exit(0)
}

mkdirSync(hooksDst, { recursive: true })
for (const name of ['pre-commit', 'pre-push']) {
  const from = join(hooksSrc, name)
  const to = join(hooksDst, name)
  if (!existsSync(from)) continue
  copyFileSync(from, to)
  try {
    chmodSync(to, 0o755)
  } catch {
    /* Windows puede ignorar chmod */
  }
  console.log(`install-git-hooks: instalado ${name}`)
}
