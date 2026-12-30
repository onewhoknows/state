// @vitest-environment jsdom
// src/runtime/runOnPageLoad/runOnPageLoad.test.ts

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

vi.mock('../hydrate.ts', () => ({ hydrate: vi.fn() }))
vi.mock('../wire/wireTree.ts', () => ({ wireTree: vi.fn() }))
vi.mock('../../fe/persist/startStorageSync.ts', () => ({ startStorageSync: vi.fn() }))
vi.mock('./installHmrRewire.ts', () => ({ installHmrRewire: vi.fn() }))

import { hydrate } from '../hydrate.ts'
import { wireTree } from '../wire/wireTree.ts'
import { startStorageSync } from '../../fe/persist/startStorageSync.ts'
import { installHmrRewire } from './installHmrRewire.ts'
import { runOnPageLoad } from './runOnPageLoad.ts'

const mockedHydrate = vi.mocked(hydrate)
const mockedWireTree = vi.mocked(wireTree)
const mockedStartStorageSync = vi.mocked(startStorageSync)
const mockedInstallHmrRewire = vi.mocked(installHmrRewire)

beforeEach(() => {
  vi.clearAllMocks()
  Object.defineProperty(document, 'readyState', {
    configurable: true,
    get: () => 'complete',
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  Object.defineProperty(document, 'readyState', {
    configurable: true,
    get: () => 'complete',
  })
})

describe('runOnPageLoad — happy path', () => {
  it('runs immediately when readyState is complete', async () => {
    await runOnPageLoad()

    expect(mockedHydrate).toHaveBeenCalledTimes(1)
    expect(mockedWireTree).toHaveBeenCalledWith(document)
    expect(mockedStartStorageSync).toHaveBeenCalledTimes(1)
    expect(mockedInstallHmrRewire).toHaveBeenCalledTimes(1)
  })

  it('calls orchestrators in order: hydrate → wireTree → startStorageSync → installHmrRewire', async () => {
    await runOnPageLoad()

    // `invocationCallOrder` reflects the exact sequence
    const hydrateOrder = mockedHydrate.mock.invocationCallOrder[0]
    const wireTreeOrder = mockedWireTree.mock.invocationCallOrder[0]
    const storageOrder = mockedStartStorageSync.mock.invocationCallOrder[0]
    const rewireOrder = mockedInstallHmrRewire.mock.invocationCallOrder[0]

    expect(hydrateOrder).toBeLessThan(wireTreeOrder!)
    expect(wireTreeOrder).toBeLessThan(storageOrder!)
    expect(storageOrder).toBeLessThan(rewireOrder!)
  })
})

describe('runOnPageLoad — DOMContentLoaded', () => {
  it('awaits DOMContentLoaded when readyState is loading', async () => {
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => 'loading',
    })

    const promise = runOnPageLoad()

    // Nothing has run yet
    expect(mockedHydrate).not.toHaveBeenCalled()
    expect(mockedWireTree).not.toHaveBeenCalled()
    expect(mockedStartStorageSync).not.toHaveBeenCalled()
    expect(mockedInstallHmrRewire).not.toHaveBeenCalled()

    // Fire DOMContentLoaded
    document.dispatchEvent(new Event('DOMContentLoaded'))
    await promise

    expect(mockedHydrate).toHaveBeenCalledTimes(1)
    expect(mockedWireTree).toHaveBeenCalledWith(document)
    expect(mockedStartStorageSync).toHaveBeenCalledTimes(1)
    expect(mockedInstallHmrRewire).toHaveBeenCalledTimes(1)
  })
})

describe('runOnPageLoad — no document', () => {
  it('returns early when document is undefined (SSR context)', async () => {
    vi.stubGlobal('document', undefined)

    await expect(runOnPageLoad()).resolves.toBeUndefined()

    expect(mockedHydrate).not.toHaveBeenCalled()
    expect(mockedWireTree).not.toHaveBeenCalled()
    expect(mockedStartStorageSync).not.toHaveBeenCalled()
    expect(mockedInstallHmrRewire).not.toHaveBeenCalled()
  })
})
