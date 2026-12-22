// src/compile/compileAll.ts
//
// Orchestrator: walk srcDir for *.state.ts, compile each, write proxies + index.
//
// Walk is recursive readdir (no glob dependency). Skips `exclude` directories
// by name, plus the outDir itself (in case it lives under srcDir).

import fs from 'node:fs'
import path from 'node:path'
import { writeIndex } from './writeIndex.ts'
import { compileStateFiles } from './compileStateFiles.ts'
import { writeCompiledState } from './writeCompiledState.ts'
import type { CompileAllOptions, CompileAllResult, CompiledStateFile } from './types.ts'
import { compileStateFile } from './compileStateFile.ts'

const DEFAULT_EXCLUDE = ['node_modules']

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
    const proxyPath = path.join(outDirAbs, relFromSrc.replace(/\.state\.ts$/, '.ts'))
    fs.rmSync(proxyPath, { force: true })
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
