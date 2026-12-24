// src/fe/eventListener.test.ts

import { describe, it, expect } from 'vitest'
import { eventListener } from './eventListener.ts'

describe('eventListener', () => {
  it('returns a callable with __kind "action"', () => {
    const fn = () => { }
    const a = eventListener(fn)
    expect(a.__kind).toBe('action')
    expect(typeof a).toBe('function')
  })

  it('is a tagger — returns the same function (no wrapper)', () => {
    const fn = () => { }
    const a = eventListener(fn)
    expect(a).toBe(fn)
  })
})
