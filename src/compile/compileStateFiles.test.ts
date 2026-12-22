// src/compile/compileStateFiles.test.ts

import { describe, it, expect, vi } from 'vitest'
import path from 'node:path'
import { compileStateFiles } from './compileStateFiles.ts'

const FIXTURES = path.resolve('src/compile/__fixtures__')

describe('compileStateFiles — batch', () => {
  it('compiles multiple files and returns results in order', async () => {
    const results = await compileStateFiles([
      path.join(FIXTURES, 'home.state.ts'),
      path.join(FIXTURES, 'nested/login.state.ts'),
    ])

    expect(results).toHaveLength(2)
    expect(results[0]?.fileBase).toBe('home')
    expect(results[1]?.fileBase).toBe('login')
  })

  it('extracts the same keys as compileStateFile for each file', async () => {
    const results = await compileStateFiles([path.join(FIXTURES, 'home.state.ts')])
    const keys = results[0]!.keys.map((k) => k.key)

    expect(keys).toContain('num1')
    expect(keys).toContain('setNum1')
    expect(keys).not.toContain('HELPER')
  })

  it('returns [] for empty input', async () => {
    expect(await compileStateFiles([])).toEqual([])
  })

  it('throws for invalid fileBase', async () => {
    await expect(compileStateFiles(['src/bad.name.state.ts']))
      .rejects.toThrow(/invalid fileBase/)
  })

  it('throws when esbuild fails to produce a namespace', async () => {
    vi.resetModules()
    vi.doMock('esbuild', () => ({
      build: vi.fn().mockResolvedValue(undefined),
    }))
    const { compileStateFiles: fresh } = await import('./compileStateFiles.ts')

    // esbuild mock doesn't write the outfile → import fails
    await expect(fresh([path.join(FIXTURES, 'home.state.ts')]))
      .rejects.toThrow()

    vi.doUnmock('esbuild')
    vi.resetModules()
  })
})
