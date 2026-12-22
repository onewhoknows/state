// src/compile/compileAll.ts
//
// Orchestrator: walk srcDir for *.state.ts, compile each, write proxies + index.
//
// Walk is recursive readdir (no glob dependency). Skips `exclude` directories
// by name, plus the outDir itself (in case it lives under srcDir).

import fs from 'node:fs'
import path from 'node:path'
import { compileStateFile } from './compileStateFile.ts'
import { writeCompiledState } from './writeCompiledState.ts'
import { writeIndex } from './writeIndex.ts'
import type { CompileAllOptions, CompileAllResult, CompiledStateFile } from './types.ts'

const DEFAULT_EXCLUDE = ['node_modules']

export async function compileAll(options: CompileAllOptions): Promise<CompileAllResult> {
  const srcDirAbs = path.resolve(options.srcDir)
  const outDirAbs = path.resolve(options.outDir)
  const excludeDirs = new Set([...DEFAULT_EXCLUDE, ...(options.exclude ?? [])])

  const stateFiles = walkForStateFiles(srcDirAbs, excludeDirs, outDirAbs)

  const compiled: CompiledStateFile[] = []
  for (const filePath of stateFiles) {
    const c = await compileStateFile(filePath)
    writeCompiledState(c, { outDir: outDirAbs, srcDir: srcDirAbs })
    compiled.push(c)
  }

  const { path: indexPath } = writeIndex(compiled, { outDir: outDirAbs })

  return { files: compiled, indexPath }
}

function walkForStateFiles(
  dir: string,
  excludeDirs: ReadonlySet<string>,
  outDirAbs: string,
): string[] {
  const results: string[] = []

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      if (excludeDirs.has(entry.name)) continue
      if (path.resolve(full) === outDirAbs) continue
      results.push(...walkForStateFiles(full, excludeDirs, outDirAbs))
    } else if (entry.isFile() && entry.name.endsWith('.state.ts')) {
      results.push(full)
    }
  }

  return results.sort()
}
