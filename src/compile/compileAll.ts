// src/compile/compileAll.ts
//
// Full compile — walk srcDir for every *.state.ts, compile all files in one
// esbuild call, write all proxies, write the index barrel.
//
// For per-file recompiles during HMR, use compileIncremental.

import path from 'node:path'
import { writeIndex } from './writeIndex.ts'
import { compileStateFiles } from './compileStateFiles.ts'
import { writeCompiledState } from './writeCompiledState.ts'
import { DEFAULT_EXCLUDE, walkForStateFiles } from './walkForStateFiles.ts'
import type { CompileAllOptions, CompileAllResult } from '../types.ts'

export async function compileAll(options: CompileAllOptions): Promise<CompileAllResult> {
  const srcDirAbs = path.resolve(options.srcDir)
  const outDirAbs = path.resolve(options.outDir)
  const excludeDirs = new Set([...DEFAULT_EXCLUDE, ...(options.exclude ?? [])])

  const stateFiles = walkForStateFiles(srcDirAbs, excludeDirs, outDirAbs)

  const compiled = await compileStateFiles(stateFiles)

  for (const c of compiled) {
    writeCompiledState(c, { outDir: outDirAbs, srcDir: srcDirAbs })
  }

  const { path: indexPath } = writeIndex(compiled, {
    outDir: outDirAbs,
    srcDir: srcDirAbs,
  })

  return { files: compiled, indexPath }
}
