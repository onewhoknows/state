// src/fe/isStateValue.test.ts

import { describe, it, expect } from 'vitest'
import { isStateValue } from './isStateValue.ts'

describe('isStateValue', () => {
  it('returns true for objects', () => {
    expect(isStateValue({})).toBe(true)
    expect(isStateValue({ __kind: 'signal' })).toBe(true)
  })

  it('returns true for functions (actions)', () => {
    expect(isStateValue(() => { })).toBe(true)
    const fn = () => { }
    Object.assign(fn, { __kind: 'action' })
    expect(isStateValue(fn)).toBe(true)
  })

  it('returns false for null', () => {
    expect(isStateValue(null)).toBe(false)
  })

  it('returns false for undefined', () => {
    expect(isStateValue(undefined)).toBe(false)
  })

  it('returns false for primitives', () => {
    expect(isStateValue(0)).toBe(false)
    expect(isStateValue('str')).toBe(false)
    expect(isStateValue(true)).toBe(false)
    expect(isStateValue(Symbol())).toBe(false)
    expect(isStateValue(BigInt(1))).toBe(false)
  })
})
