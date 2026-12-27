/// <reference types="node" />

// src/compile/writeCompiledState.test.ts

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { writeCompiledState } from './writeCompiledState.ts'
import type { CompiledStateFile } from '../types.ts'

let tmpDir: string

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'state-write-test-'))
})

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

function fixture(overrides: Partial<CompiledStateFile> = {}): CompiledStateFile {
  return {
    filePath: path.join(tmpDir, 'src', 'home.state.ts'),
    fileBase: 'home',
    keys: [
      { key: 'num1', kind: 'signal' },
      { key: 'num2', kind: 'signal' },
      { key: 'sum', kind: 'computed' },
      { key: 'setNum1', kind: 'action' },
    ],
    ...overrides,
  }
}

describe('writeCompiledState — runtime (.js)', () => {
  it('writes a .js file with runtime imports', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    expect(content).toContain(`import { num1, num2, sum, setNum1 } from "../src/home.state.ts"`)
  })

  it('attaches __id to each key via Object.assign', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    expect(content).toContain('num1: Object.assign(num1, { __id: "home.num1" }),')
    expect(content).toContain('sum: Object.assign(sum, { __id: "home.sum" }),')
    expect(content).toContain('setNum1: Object.assign(setNum1, { __id: "home.setNum1" }),')
  })

  it('exports const <fileBase>', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    expect(content).toContain('export const home = {')
  })

  it('calls register at module load', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    expect(content).toContain('register(home)')
  })

  it('emits an HMR accept block that transfers signals, re-registers, and re-wires changeListeners', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    expect(content).toContain('if (import.meta.hot) {')
    expect(content).toContain('transferSignals(home, newModule.home)')
    expect(content).toContain('register(newModule.home)')
    expect(content).toContain('rewireChangeListeners()')
  })

  it('does NOT emit TypeScript type assertions in the .js output', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    expect(content).not.toContain(' as typeof ')
    expect(content).not.toMatch(/\bas\s+[A-Za-z_$]/)
  })

  it('imports unregister from the fe barrel', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    expect(content).toContain(
      `import { register, transferSignals, rewireChangeListeners, unregister } from '@onewhoknows/state/fe'`,
    )
  })

  it('emits an import.meta.hot.dispose hook with unregister calls per key', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    expect(content).toContain('import.meta.hot.dispose')
    expect(content).toContain('unregister("home.num1")')
    expect(content).toContain('unregister("home.num2")')
    expect(content).toContain('unregister("home.sum")')
    expect(content).toContain('unregister("home.setNum1")')
  })

  it('emits dispose hook before accept hook (order matters for HMR)', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.jsPath, 'utf8')
    const disposeIdx = content.indexOf('import.meta.hot.dispose')
    const acceptIdx = content.indexOf('import.meta.hot.accept')
    expect(disposeIdx).toBeLessThan(acceptIdx)
  })
})

describe('writeCompiledState — types (.d.ts)', () => {
  it('writes a .d.ts file with import type', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.dtsPath, 'utf8')
    expect(content).toContain(
      `import type { num1 as _num1, num2 as _num2, sum as _sum, setNum1 as _setNum1 } from "../src/home.state.ts"`,
    )
  })

  it('declares calculator with typeof _numX & { readonly __id }', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.dtsPath, 'utf8')
    expect(content).toContain('export declare const home: {')
    expect(content).toContain('num1: typeof _num1 & { readonly __id: "home.num1" }')
    expect(content).toContain('sum: typeof _sum & { readonly __id: "home.sum" }')
    expect(content).toContain('setNum1: typeof _setNum1 & { readonly __id: "home.setNum1" }')
  })

  it('includes @see {@link _numX} JSDoc per property', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.dtsPath, 'utf8')
    expect(content).toContain('@see {@link _num1}')
    expect(content).toContain('@see {@link _sum}')
    expect(content).toContain('@see {@link _setNum1}')
  })

  it('uses import type (not plain import) — required for @link resolution', () => {
    const result = writeCompiledState(fixture(), {
      outDir: path.join(tmpDir, '.state'),
      srcDir: path.join(tmpDir, 'src'),
    })
    const content = fs.readFileSync(result.dtsPath, 'utf8')
    expect(content).toContain('import type {')
    expect(content).not.toMatch(/^import \{/m)
  })
})

describe('writeCompiledState — file placement', () => {
  it('writes .js and .d.ts to outDir/<base>', () => {
    const srcDir = path.join(tmpDir, 'src')
    const outDir = path.join(tmpDir, '.state')
    const filePath = path.join(srcDir, 'home.state.ts')

    const result = writeCompiledState(fixture({ filePath }), { outDir, srcDir })

    expect(result.jsPath).toBe(path.join(outDir, 'home.js'))
    expect(result.dtsPath).toBe(path.join(outDir, 'home.d.ts'))
    expect(fs.existsSync(result.jsPath)).toBe(true)
    expect(fs.existsSync(result.dtsPath)).toBe(true)
  })

  it('mirrors nested directory structure', () => {
    const srcDir = path.join(tmpDir, 'src')
    const outDir = path.join(tmpDir, '.state')
    const filePath = path.join(srcDir, 'auth', 'login.state.ts')

    const result = writeCompiledState(
      fixture({ filePath, fileBase: 'login' }),
      { outDir, srcDir },
    )

    expect(result.jsPath).toBe(path.join(outDir, 'auth', 'login.js'))
    expect(result.dtsPath).toBe(path.join(outDir, 'auth', 'login.d.ts'))
    expect(fs.existsSync(result.jsPath)).toBe(true)
    expect(fs.existsSync(result.dtsPath)).toBe(true)
  })

  it('creates intermediate directories as needed', () => {
    const srcDir = path.join(tmpDir, 'src')
    const outDir = path.join(tmpDir, '.state')
    const filePath = path.join(srcDir, 'a', 'b', 'c', 'deep.state.ts')

    const result = writeCompiledState(
      fixture({ filePath, fileBase: 'deep' }),
      { outDir, srcDir },
    )

    expect(fs.existsSync(result.jsPath)).toBe(true)
    expect(fs.existsSync(result.dtsPath)).toBe(true)
  })
})
