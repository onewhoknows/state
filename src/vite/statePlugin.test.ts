/// <reference types="node" />

// state/src/vite/statePlugin.test.ts

import path from 'node:path'
import { statePlugin } from './statePlugin.ts'
import { describe, it, expect, vi, beforeEach, afterEach, type MockInstance } from 'vitest'

const { mockCompileAll, mockCompileIncremental } = vi.hoisted(() => ({
  mockCompileAll: vi.fn(),
  mockCompileIncremental: vi.fn(),
}))

vi.mock('../compile/compileAll.ts', () => ({
  compileAll: mockCompileAll,
}))

vi.mock('../compile/compileIncremental.ts', () => ({
  compileIncremental: mockCompileIncremental,
}))


let cwdSpy: MockInstance

beforeEach(() => {
  vi.clearAllMocks()
  mockCompileAll.mockResolvedValue({ files: [], indexPath: '.state/index.ts' })
  cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue('/fake/project')
})

afterEach(() => {
  cwdSpy.mockRestore()
})

describe('state plugin — shape', () => {
  it('returns a plugin with the right name and enforce', () => {
    const plugin = statePlugin()
    expect(plugin.name).toBe('@onewhoknows/state')
    expect(plugin.enforce).toBe('pre')
  })

  it('exposes config, configResolved, configureServer hooks', () => {
    const plugin = statePlugin()
    expect(typeof plugin.config).toBe('function')
    expect(typeof plugin.configResolved).toBe('function')
    expect(typeof plugin.configureServer).toBe('function')
  })
})

describe('state plugin — config (alias)', () => {
  it('injects the @onewhoknows/state/compiled alias with default outDir', () => {
    const plugin = statePlugin()
    const result = (plugin.config as any)()

    expect(result.resolve.alias['@onewhoknows/state/compiled'])
      .toBe(path.resolve('/fake/project', '.state', 'index.ts'))
  })

  it('respects custom outDir in the alias', () => {
    const plugin = statePlugin({ outDir: '.gen' })
    const result = (plugin.config as any)()

    expect(result.resolve.alias['@onewhoknows/state/compiled'])
      .toBe(path.resolve('/fake/project', '.gen', 'index.ts'))
  })
})

describe('state plugin — configResolved', () => {
  it('runs compileAll with default options', async () => {
    const plugin = statePlugin()
    await (plugin.configResolved as any)()

    expect(mockCompileAll).toHaveBeenCalledWith({
      srcDir: 'src',
      outDir: '.state',
      exclude: undefined,
    })
  })

  it('passes custom srcDir/outDir/exclude through', async () => {
    const plugin = statePlugin({ srcDir: 'app', outDir: '.gen', exclude: ['dist'] })
    await (plugin.configResolved as any)()

    expect(mockCompileAll).toHaveBeenCalledWith({
      srcDir: 'app',
      outDir: '.gen',
      exclude: ['dist'],
    })
  })
})

describe('state plugin — configureServer watcher', () => {
  function makeServer() {
    const watcherOn = vi.fn()
    const wsSend = vi.fn()
    return { watcher: { on: watcherOn }, ws: { send: wsSend }, _watcherOn: watcherOn, _wsSend: wsSend }
  }

  it('registers add, change, unlink handlers', () => {
    const plugin = statePlugin()
    const server = makeServer()
      ; (plugin.configureServer as any)(server)

    expect(server._watcherOn).toHaveBeenCalledWith('add', expect.any(Function))
    expect(server._watcherOn).toHaveBeenCalledWith('change', expect.any(Function))
    expect(server._watcherOn).toHaveBeenCalledWith('unlink', expect.any(Function))
  })

  it('change handler ignores non-.state.ts files', async () => {
    const plugin = statePlugin()
    const server = makeServer()
      ; (plugin.configureServer as any)(server)

    const changeHandler = server._watcherOn.mock.calls.find(([e]) => e === 'change')![1]
    await changeHandler('/some/path/App.tsx')

    expect(mockCompileIncremental).not.toHaveBeenCalled()
  })

  it('change handler re-compiles .state.ts files', async () => {
    const plugin = statePlugin()
    const server = makeServer()
      ; (plugin.configureServer as any)(server)

    const changeHandler = server._watcherOn.mock.calls.find(([e]) => e === 'change')![1]
    await changeHandler('/some/path/home.state.ts')

    expect(mockCompileIncremental).toHaveBeenCalledWith(
      '/some/path/home.state.ts',
      expect.objectContaining({ srcDir: 'src', outDir: '.state' }),
    )
  })


  it('does not trigger a full reload on .state.ts change — relies on HMR accept', async () => {
    const plugin = statePlugin()
    const server = makeServer()
      ; (plugin.configureServer as any)(server)

    const changeHandler = server._watcherOn.mock.calls.find(([e]) => e === 'change')![1]
    await changeHandler('/some/path/home.state.ts')

    expect(mockCompileIncremental).toHaveBeenCalled()
    expect(server._wsSend).not.toHaveBeenCalled()
  })
})
