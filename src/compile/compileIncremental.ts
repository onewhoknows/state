// src/compile/compileIncremental.ts
//
// Incremental compile for HMR — recompiles a single changed (or added) file
// or deletes the proxy for a removed file, then rebuilds the index from a
// fresh walk. The walk itself doesn't invoke esbuild, so the expensive step
// is O(1) per change instead of O(N) for a full compileAll.

import fs from 'node:fs'
import path from 'node:path'
import { compileStateFile } from './compileStateFile.ts'
import { writeCompiledState } from './writeCompiledState.ts'
import { writeIndex } from './writeIndex.ts'
import { DEFAULT_EXCLUDE, walkForStateFiles } from './walkForStateFiles.ts'
import type { CompileAllOptions, CompiledStateFile } from '../types.ts'

export async function compileIncremental(
  filePath: string,
  options: CompileAllOptions,
): Promise<void> {
  const srcDirAbs = path.resolve(options.srcDir)
  const outDirAbs = path.resolve(options.outDir)
  const excludeDirs = new Set([...DEFAULT_EXCLUDE, ...(options.exclude ?? [])])
  const absPath = path.resolve(filePath)

  if (fs.existsSync(absPath)) {
    // File exists — compile just this one
    const compiled = await compileStateFile(absPath)
    writeCompiledState(compiled, { outDir: outDirAbs, srcDir: srcDirAbs })
  } else {
    // File removed — delete its proxy
    const relFromSrc = path.relative(srcDirAbs, absPath)
    const base = relFromSrc.replace(/\.state\.ts$/, '')
    fs.rmSync(path.join(outDirAbs, `${base}.js`), { force: true })
    fs.rmSync(path.join(outDirAbs, `${base}.d.ts`), { force: true })
  }

  // Re-write the index from a fresh walk (cheap — no esbuild)
  const stateFiles = walkForStateFiles(srcDirAbs, excludeDirs, outDirAbs)
  const compiledForIndex: CompiledStateFile[] = stateFiles.map((f) => ({
    filePath: f,
    fileBase: path.basename(f, '.state.ts'),
    keys: [],
  }))

  writeIndex(compiledForIndex, { outDir: outDirAbs, srcDir: srcDirAbs })
}
