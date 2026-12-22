// src/compile/compileStateFile.ts

import { build } from 'esbuild'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { isStateValue } from '../fe/isStateValue.ts'
import type { CompiledStateFile, StateKey, StateKind } from './types.ts'

const STATE_KINDS: ReadonlySet<string> = new Set(['signal', 'computed', 'action'])

export async function compileStateFile(filePath: string): Promise<CompiledStateFile> {
  const abs = path.resolve(filePath)
  
  const fileBase = path.basename(abs, '.state.ts')

  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fileBase)) {
    throw new Error(
      `[state] invalid fileBase "${fileBase}" (from ${abs}) — must be a valid ` +
      `JavaScript identifier (letters, digits, _, $; cannot start with a digit; ` +
      `no dots or hyphens). Rename the file to e.g. "${fileBase.replace(/[^A-Za-z0-9_$]/g, '')}.state.ts".`,
    )
  }

  const result = await build({
    entryPoints: [abs],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
    metafile: false,
  })

  const outputFile = result.outputFiles?.[0]
  if (!outputFile) throw new Error(`[state] esbuild produced no output for ${abs}`)

  const tmpPath = path.join(
    os.tmpdir(),
    `onewhoknows-state-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.mjs`,
  )
  fs.writeFileSync(tmpPath, outputFile.text)

  try {
    const mod = await import(pathToFileURL(tmpPath).href)
    const keys: StateKey[] = []

    for (const [key, val] of Object.entries(mod)) {
      if (isStateValue(val) && '__kind' in val) {
        const kind = (val as { __kind: unknown }).__kind
        if (typeof kind === 'string' && STATE_KINDS.has(kind)) {
          keys.push({ key, kind: kind as StateKind })
        }
      }
    }

    return { filePath: abs, fileBase, keys }
  } finally {
    fs.rmSync(tmpPath, { force: true })
  }
}
