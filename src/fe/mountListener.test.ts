// src/fe/mountListener.test.ts

import { describe, it, expect } from 'vitest'
import { mountListener } from './mountListener.ts'

describe('mountListener', () => {
  it('returns a callable with __kind "action"', () => {
    const fn = () => { }
    const a = mountListener(fn)
    expect(a.__kind).toBe('action')
    expect(typeof a).toBe('function')
  })

  it('is a tagger — returns the same function (no wrapper)', () => {
    const fn = () => { }
    const a = mountListener(fn)
    expect(a).toBe(fn)
  })
})
