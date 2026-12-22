// @vitest-environment jsdom
// src/fe/persist/writePersist.test.ts

import { writePersist } from './writePersist.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('writePersist', () => {
  it('writes JSON to localStorage', () => {
    writePersist({ type: 'localStorage', key: 'k' }, { x: 1 })
    expect(localStorage.getItem('k')).toBe(JSON.stringify({ x: 1 }))
  })

  it('writes JSON to sessionStorage', () => {
    writePersist({ type: 'sessionStorage', key: 'k' }, 'hello')
    expect(sessionStorage.getItem('k')).toBe('"hello"')
  })

  it('silently ignores when setItem throws (quota exceeded)', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    expect(() => writePersist({ type: 'localStorage', key: 'k' }, 'x')).not.toThrow()
    spy.mockRestore()
  })

  it('silently returns when storage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined)
    try {
      expect(() => writePersist({ type: 'localStorage', key: 'k' }, 'x')).not.toThrow()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
