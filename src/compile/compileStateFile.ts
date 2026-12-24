// src/compile/compileStateFile.ts

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
import { extractKeys } from './extractKeys.ts'
import type { CompiledStateFile } from '../types.ts'
import { validateFileBase } from './validateFileBase.ts'

export async function compileStateFile(filePath: string): Promise<CompiledStateFile> {
  const abs = path.resolve(filePath)
  
  const fileBase = path.basename(abs, '.state.ts')

  validateFileBase(fileBase, abs)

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
    const keys = extractKeys(mod)
    return { filePath: abs, fileBase, keys }
  } finally {
    fs.rmSync(tmpPath, { force: true })
  }
}
