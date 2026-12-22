/// <reference types="node" />

// src/bin/binImplementation.test.ts

import { describe, it, expect, vi, beforeEach, afterEach, type MockInstance } from 'vitest'

const { mockCompileAll } = vi.hoisted(() => ({
  mockCompileAll: vi.fn(),
}))

vi.mock('../compile/compileAll.ts', () => ({
  compileAll: mockCompileAll,
}))

import { binRun } from './binImplementation.ts'

const originalArgv = process.argv

let exitSpy: MockInstance
let logSpy: MockInstance
let errorSpy: MockInstance

beforeEach(() => {
  vi.clearAllMocks()
  mockCompileAll.mockResolvedValue({
    files: [{ filePath: '/src/home.state.ts', fileBase: 'home', keys: [] }],
    indexPath: '.state/index.ts',
  })
  exitSpy = vi.spyOn(process, 'exit').mockImplementation((code) => {
    throw new Error(`process.exit(${String(code)})`)
  })
  logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => { })
})

afterEach(() => {
  process.argv = originalArgv
  vi.restoreAllMocks()
})

async function runBin(argv: string[]): Promise<void> {
  process.argv = ['node', '/path/to/state', ...argv]
  await binRun()
}

// ─── help ───────────────────────────────────────────────────────────

describe('bin — help', () => {
  it('shows help and exits 1 with no command', async () => {
    await expect(runBin([])).rejects.toThrow('process.exit(1)')
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Usage'))
    expect(exitSpy).toHaveBeenCalledWith(1)
  })

  it('shows help and exits 0 with --help', async () => {
    await expect(runBin(['--help'])).rejects.toThrow('process.exit(0)')
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Usage'))
    expect(exitSpy).toHaveBeenCalledWith(0)
  })

  it('shows help and exits 0 with -h', async () => {
    await expect(runBin(['-h'])).rejects.toThrow('process.exit(0)')
    expect(exitSpy).toHaveBeenCalledWith(0)
  })
})

// ─── version ────────────────────────────────────────────────────────

describe('bin — version', () => {
  it('prints version and exits 0 with --version', async () => {
    await expect(runBin(['--version'])).rejects.toThrow('process.exit(0)')
    expect(logSpy).toHaveBeenCalledWith(expect.stringMatching(/^state v\d+\.\d+\.\d+/))
    expect(exitSpy).toHaveBeenCalledWith(0)
  })

  it('prints version and exits 0 with -v', async () => {
    await expect(runBin(['-v'])).rejects.toThrow('process.exit(0)')
    expect(exitSpy).toHaveBeenCalledWith(0)
  })
})

// ─── unknown command ────────────────────────────────────────────────

describe('bin — unknown command', () => {
  it('errors on unknown command, shows help, exits 1', async () => {
    await expect(runBin(['nope'])).rejects.toThrow('process.exit(1)')
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Unknown command: nope'))
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Usage'))
    expect(exitSpy).toHaveBeenCalledWith(1)
  })
})

// ─── build command ──────────────────────────────────────────────────

describe('bin — build', () => {
  it('runs compileAll with defaults', async () => {
    await runBin(['build'])

    expect(mockCompileAll).toHaveBeenCalledWith({
      srcDir: 'src',
      outDir: '.state',
      exclude: undefined,
    })
  })

  it('respects --src and --out', async () => {
    await runBin(['build', '--src', 'app', '--out', '.gen'])

    expect(mockCompileAll).toHaveBeenCalledWith({
      srcDir: 'app',
      outDir: '.gen',
      exclude: undefined,
    })
  })

  it('respects multiple --exclude flags', async () => {
    await runBin(['build', '--exclude', 'node_modules', '--exclude', 'dist'])

    expect(mockCompileAll).toHaveBeenCalledWith({
      srcDir: 'src',
      outDir: '.state',
      exclude: ['node_modules', 'dist'],
    })
  })

  it('logs a success message with the compiled file count and index path', async () => {
    await runBin(['build'])

    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Compiled 1'))
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('.state/index.ts'))
  })
})

// ─── error handling ─────────────────────────────────────────────────

describe('bin — command error handling', () => {
  it('catches Error instances, logs the message, exits 1', async () => {
    mockCompileAll.mockRejectedValueOnce(new Error('esbuild exploded'))

    await expect(runBin(['build'])).rejects.toThrow('process.exit(1)')
    expect(errorSpy).toHaveBeenCalledWith('esbuild exploded')
  })

  it('catches non-Error throws, logs the raw value, exits 1', async () => {
    mockCompileAll.mockRejectedValueOnce('raw-string-error')

    await expect(runBin(['build'])).rejects.toThrow('process.exit(1)')
    expect(errorSpy).toHaveBeenCalledWith('raw-string-error')
  })
})

// ─── argv[1] fallback ───────────────────────────────────────────────

describe('bin — invokedAs fallback', () => {
  it('falls back to "state" when process.argv[1] is missing', async () => {
    process.argv = ['node']  // argv[1] is undefined

    await expect(binRun()).rejects.toThrow('process.exit(1)')
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Usage: state'))
  })
})
