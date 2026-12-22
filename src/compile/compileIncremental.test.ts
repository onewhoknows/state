/// <reference types="node" />

// src/compile/compileIncremental.test.ts

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { compileAll } from './compileAll.ts'
import { compileIncremental } from './compileIncremental.ts'

let tmpDir: string

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'state-incremental-test-'))
})

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

describe('compileIncremental', () => {
  it('compiles a single changed file and rewrites the index', async () => {
    const srcDir = path.join(tmpDir, 'src')
    fs.mkdirSync(srcDir, { recursive: true })
    fs.writeFileSync(path.join(srcDir, 'a.state.ts'),
      'export const x = { __kind: "signal", __id: "a.x" }')
    fs.writeFileSync(path.join(srcDir, 'b.state.ts'),
      'export const y = { __kind: "signal", __id: "b.y" }')

    const outDir = path.join(tmpDir, '.state')
    await compileAll({ srcDir, outDir })

    // Change file a and call incremental
    fs.writeFileSync(path.join(srcDir, 'a.state.ts'),
      'export const x = { __kind: "signal", __id: "a.x" }\nexport const z = { __kind: "signal", __id: "a.z" }')
    await compileIncremental(path.join(srcDir, 'a.state.ts'), { srcDir, outDir })

    const proxy = fs.readFileSync(path.join(outDir, 'a.js'), 'utf8')
    expect(proxy).toContain('z:')
    const index = fs.readFileSync(path.join(outDir, 'index.ts'), 'utf8')
    expect(index).toContain('export { a }')
    expect(index).toContain('export { b }')
  })

  it('deletes the proxy and rewrites the index on unlink', async () => {
    const srcDir = path.join(tmpDir, 'src')
    fs.mkdirSync(srcDir, { recursive: true })
    fs.writeFileSync(path.join(srcDir, 'a.state.ts'),
      'export const x = { __kind: "signal", __id: "a.x" }')

    const outDir = path.join(tmpDir, '.state')
    await compileAll({ srcDir, outDir })

    fs.rmSync(path.join(srcDir, 'a.state.ts'))
    await compileIncremental(path.join(srcDir, 'a.state.ts'), { srcDir, outDir })

    expect(fs.existsSync(path.join(outDir, 'a.js'))).toBe(false)
    expect(fs.existsSync(path.join(outDir, 'a.d.ts'))).toBe(false)
    const index = fs.readFileSync(path.join(outDir, 'index.ts'), 'utf8')
    expect(index).not.toContain('export { a }')
  })
})
