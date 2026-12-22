// src/compile/walkForStateFiles.ts
//
// Recursive directory walk for *.state.ts files. Shared by compileAll (full
// walk) and compileIncremental (index rebuild walk). Skips directories by name
// (exclude set) and the outDir itself (in case it lives under srcDir).
//
// Results are sorted for determinism — same input, same output regardless of
// filesystem iteration order.

import fs from 'node:fs'
import path from 'node:path'

export const DEFAULT_EXCLUDE = ['node_modules']

export function walkForStateFiles(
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
