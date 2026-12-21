#!/usr/bin/env node
/** Syncs proofkit's self-contained runtime into a dedicated vendor directory in a consuming repo. */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const allowDirty = process.argv.includes('--allow-dirty')
const targetArgument = process.argv.slice(2).find(argument => !argument.startsWith('--'))
const target = targetArgument ? path.resolve(targetArgument) : undefined

if (!target || !path.basename(target).includes('proofkit')) {
  console.error('Usage: node scripts/sync-into.mjs /path/to/repo/**/proofkit')
  console.error('The target must be a dedicated directory whose name contains "proofkit".')
  process.exit(1)
}

const files = [
  'LICENSE',
  'index.cjs',
  'index.mjs',
  'contract.d.ts',
  'package.json',
  'src/frame.cjs',
  'src/video.cjs',
  'src/contract.cjs',
]

function revision() {
  try {
    return execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return 'uncommitted'
  }
}

function dirty() {
  try {
    return execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' }).trim().length > 0
  } catch {
    return true
  }
}

if (dirty() && !allowDirty) {
  console.error('proofkit: canonical checkout has uncommitted changes; commit them or pass --allow-dirty')
  process.exit(1)
}

await fs.rm(target, { recursive: true, force: true })
for (const file of files) {
  const destination = path.join(target, file)
  await fs.mkdir(path.dirname(destination), { recursive: true })
  await fs.copyFile(path.join(root, file), destination)
}
await fs.writeFile(
  path.join(target, '.proofkit-sync.json'),
  `${JSON.stringify({ revision: revision(), files }, null, 2)}\n`,
)
console.log(`proofkit: synced ${files.length} files to ${target}`)
