// @vitest-environment jsdom
// src/fe/persist/readPersist.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { readPersist } from './readPersist.ts'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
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
