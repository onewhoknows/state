// @vitest-environment jsdom
// src/fe/persist/startStorageSync.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

beforeEach(() => {
  vi.resetModules()
  vi.restoreAllMocks()
})

describe('startStorageSync', () => {
  it('attaches storage and visibilitychange listeners', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const docAddSpy = vi.spyOn(document, 'addEventListener')

    const { startStorageSync } = await import('./startStorageSync.ts')
    startStorageSync()

    expect(addSpy).toHaveBeenCalledWith('storage', expect.any(Function))
    expect(docAddSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function))
  })

  it('is idempotent — second call does not attach again', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')

    const { startStorageSync } = await import('./startStorageSync.ts')
    startStorageSync()
    startStorageSync()

    const storageCalls = addSpy.mock.calls.filter(([e]) => e === 'storage')
    expect(storageCalls.length).toBe(1)
  })

  it('does nothing when window is undefined', async () => {
    vi.stubGlobal('window', undefined)
    const { startStorageSync } = await import('./startStorageSync.ts')
    expect(() => startStorageSync()).not.toThrow()
    vi.unstubAllGlobals()
  })
})
