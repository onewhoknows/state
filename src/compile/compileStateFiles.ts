// src/compile/compileStateFiles.ts
//
// Compile ALL .state.ts files in ONE esbuild call using stdin. esbuild bundles
// a synthetic entry that imports every file and re-exports each namespace,
// producing one temp output. We import it once, read each namespace, and
// return per-file keys. ~10x faster than N separate esbuild calls for N files.

import { build } from 'esbuild'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { extractKeys } from './extractKeys.ts'
import { validateFileBase } from './validateFileBase.ts'
import type { CompiledStateFile } from '../types.ts'

export async function compileStateFiles(filePaths: string[]): Promise<CompiledStateFile[]> {
  if (filePaths.length === 0) return []

  const absPaths = filePaths.map((p) => path.resolve(p))

  for (const absPath of absPaths) {
    validateFileBase(path.basename(absPath, '.state.ts'), absPath)
  }

  const stdinContent = absPaths
    .map((p, i) => `import * as m${i} from ${JSON.stringify(p)}; export { m${i} }`)
    .join('\n')

  const tmpPath = path.join(
    os.tmpdir(),
    `state-compile-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.mjs`,
  )

  try {
    await build({
      stdin: {
        contents: stdinContent,
        resolveDir: process.cwd(),
        loader: 'js',
      },
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile: tmpPath,
      logLevel: 'silent',
    })

    const mod = await import(pathToFileURL(tmpPath).href)

    const results: CompiledStateFile[] = []
    for (let i = 0; i < absPaths.length; i++) {
      const absPath = absPaths[i]!
      const ns = mod[`m${i}`] as Record<string, unknown>
      const fileBase = path.basename(absPath, '.state.ts')
      const keys = extractKeys(ns)
      results.push({ filePath: absPath, fileBase, keys })
    }
    return results
  } finally {
    fs.rmSync(tmpPath, { force: true })
  }
}
