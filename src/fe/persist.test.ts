// @vitest-environment jsdom

// src/fe/persist.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPersist, readPersist, writePersist } from './persist.ts'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('createPersist', () => {
  it('returns localStorage info for { localStorage: key }', () => {
    expect(createPersist({ localStorage: 'k' })).toEqual({ type: 'localStorage', key: 'k' })
  })

  it('returns sessionStorage info for { sessionStorage: key }', () => {
    expect(createPersist({ sessionStorage: 'k' })).toEqual({ type: 'sessionStorage', key: 'k' })
  })
})

describe('readPersist', () => {
  it('reads and parses localStorage values', () => {
    localStorage.setItem('k', JSON.stringify({ x: 1 }))
    expect(readPersist({ type: 'localStorage', key: 'k' })).toEqual({ x: 1 })
  })

  it('reads and parses sessionStorage values', () => {
    sessionStorage.setItem('k', JSON.stringify([1, 2]))
    expect(readPersist({ type: 'sessionStorage', key: 'k' })).toEqual([1, 2])
  })

  it('returns undefined when key does not exist', () => {
    expect(readPersist({ type: 'localStorage', key: 'missing' })).toBeUndefined()
  })

  it('returns undefined when JSON is invalid', () => {
    localStorage.setItem('k', 'not json')
    expect(readPersist({ type: 'localStorage', key: 'k' })).toBeUndefined()
  })

  it('returns undefined when storage throws (access error)', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage')
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { throw new Error('blocked') },
    })
    expect(readPersist({ type: 'localStorage', key: 'k' })).toBeUndefined()
    if (original) Object.defineProperty(window, 'localStorage', original)
  })

  it('returns undefined when storage is unavailable', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage')
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { return undefined },
    })
    try {
      expect(readPersist({ type: 'localStorage', key: 'k' })).toBeUndefined()
    } finally {
      if (original) Object.defineProperty(window, 'localStorage', original)
    }
  })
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
