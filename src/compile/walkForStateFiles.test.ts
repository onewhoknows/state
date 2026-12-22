// src/compile/walkForStateFiles.test.ts

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { DEFAULT_EXCLUDE, walkForStateFiles } from './walkForStateFiles.ts'

let tmpDir: string

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'state-walk-test-'))
})

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

describe('walkForStateFiles', () => {
  it('returns only .state.ts files, sorted', () => {
    fs.writeFileSync(path.join(tmpDir, 'z.state.ts'), '')
    fs.writeFileSync(path.join(tmpDir, 'a.state.ts'), '')
    fs.writeFileSync(path.join(tmpDir, 'other.ts'), '')

    const result = walkForStateFiles(tmpDir, new Set(), path.join(tmpDir, '.state'))
    expect(result.map((f) => path.basename(f))).toEqual(['a.state.ts', 'z.state.ts'])
  })

  it('recurses into subdirectories', () => {
    const sub = path.join(tmpDir, 'sub')
    fs.mkdirSync(sub)
    fs.writeFileSync(path.join(sub, 'a.state.ts'), '')

    const result = walkForStateFiles(tmpDir, new Set(), path.join(tmpDir, '.state'))
    expect(result.length).toBe(1)
    expect(result[0]).toContain('sub')
  })

  it('skips directories in the exclude set', () => {
    const skip = path.join(tmpDir, 'node_modules')
    fs.mkdirSync(skip)
    fs.writeFileSync(path.join(skip, 'a.state.ts'), '')
    fs.writeFileSync(path.join(tmpDir, 'b.state.ts'), '')

    const result = walkForStateFiles(tmpDir, new Set(DEFAULT_EXCLUDE), path.join(tmpDir, '.state'))
    expect(result.map((f) => path.basename(f))).toEqual(['b.state.ts'])
  })

  it('skips the outDir when it lives under srcDir', () => {
    const out = path.join(tmpDir, '.state')
    fs.mkdirSync(out)
    fs.writeFileSync(path.join(out, 'a.state.ts'), '')
    fs.writeFileSync(path.join(tmpDir, 'b.state.ts'), '')

    const result = walkForStateFiles(tmpDir, new Set(), out)
    expect(result.map((f) => path.basename(f))).toEqual(['b.state.ts'])
  })

  it('DEFAULT_EXCLUDE contains node_modules', () => {
    expect(DEFAULT_EXCLUDE).toContain('node_modules')
  })
})
