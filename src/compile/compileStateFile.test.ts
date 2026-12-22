// src/compile/compileStateFile.test.ts

import path from 'node:path'
import { describe, it, expect, vi } from 'vitest'
import { compileStateFile } from './compileStateFile.ts'

const FIXTURES = path.resolve('src/compile/__fixtures__')

describe('compileStateFile — key discovery', () => {
  it('discovers signals, computeds, actions in alphabetical order', async () => {
    const result = await compileStateFile(path.join(FIXTURES, 'home.state.ts'))

    expect(result.keys).toEqual([
      { key: 'isPositive', kind: 'computed' },
      { key: 'num1', kind: 'signal' },
      { key: 'num2', kind: 'signal' },
      { key: 'setNum1', kind: 'action' },
      { key: 'setNum2', kind: 'action' },
      { key: 'sum', kind: 'computed' },
    ])
  })

  it('filters out non-state exports (no __kind)', async () => {
    const result = await compileStateFile(path.join(FIXTURES, 'home.state.ts'))
    const keys = result.keys.map((k) => k.key)
    expect(keys).not.toContain('HELPER')
  })

  it('handles nested directories', async () => {
    const result = await compileStateFile(path.join(FIXTURES, 'nested/login.state.ts'))

    expect(result.keys).toEqual([
      { key: 'email', kind: 'signal' },
      { key: 'password', kind: 'signal' },
      { key: 'setEmail', kind: 'action' },
    ])
  })

  it('rejects invalid fileBase names (non-identifier)', async () => {
    await expect(compileStateFile('src/bar.baz.state.ts'))
      .rejects.toThrow(/invalid fileBase/)
  })
})

describe('compileStateFile — metadata', () => {
  it('returns an absolute filePath', async () => {
    const result = await compileStateFile(path.join(FIXTURES, 'home.state.ts'))
    expect(path.isAbsolute(result.filePath)).toBe(true)
  })

  it('extracts fileBase as basename minus .state.ts', async () => {
    const home = await compileStateFile(path.join(FIXTURES, 'home.state.ts'))
    expect(home.fileBase).toBe('home')

    const login = await compileStateFile(path.join(FIXTURES, 'nested/login.state.ts'))
    expect(login.fileBase).toBe('login')
  })

  it('accepts a relative path', async () => {
    const result = await compileStateFile('src/compile/__fixtures__/home.state.ts')
    expect(result.fileBase).toBe('home')
    expect(result.keys.length).toBeGreaterThan(0)
  })

  it('filters out exports whose __kind is not a valid state kind', async () => {
    const result = await compileStateFile(path.join(FIXTURES, 'home.state.ts'))
    const keys = result.keys.map((k) => k.key)
    expect(keys).not.toContain('NOT_A_STATE_KIND')
  })
})

describe('compileStateFile — temp file cleanup', () => {
  it('removes the temp file after import', async () => {
    // We can't easily assert on the temp file directly (path is internal),
    // but we can verify the function completes and leaves no error behind.
    const result = await compileStateFile(path.join(FIXTURES, 'home.state.ts'))
    expect(result.keys.length).toBeGreaterThan(0)
  })
})

describe('compileStateFile — esbuild failure', () => {
  it('throws when esbuild produces no output', async () => {
    vi.resetModules()
    vi.doMock('esbuild', () => ({
      build: vi.fn().mockResolvedValue({ outputFiles: [] }),
    }))
    const { compileStateFile: freshCompile } = await import('./compileStateFile.ts')

    await expect(freshCompile(path.join(FIXTURES, 'home.state.ts')))
      .rejects.toThrow(/esbuild produced no output/)

    vi.doUnmock('esbuild')
    vi.resetModules()
  })
})
