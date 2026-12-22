// src/be/ids.test.ts

import { describe, it, expect } from 'vitest'
import { getId } from './ids.ts'

describe('getId', () => {
  it('returns the __id from a valid compiled value', () => {
    expect(getId({ __id: 'home.sum' }, 'test')).toBe('home.sum')
  })

  it('throws when x is null', () => {
    expect(() => getId(null, 'test')).toThrow(/@onewhoknows\/state\/test/)
  })

  it('throws when x is a string (not object)', () => {
    expect(() => getId('home.sum', 'test')).toThrow(/@onewhoknows\/state\/test/)
  })

  it('throws when x is an object without __id', () => {
    expect(() => getId({ __kind: 'signal' }, 'test')).toThrow(/@onewhoknows\/state\/test/)
  })

  it('throws when __id is not a string', () => {
    expect(() => getId({ __id: 123 }, 'test')).toThrow(/@onewhoknows\/state\/test/)
  })

  it('includes the binding name in the error message', () => {
    expect(() => getId({}, 'setText')).toThrow(/setText/)
    expect(() => getId({}, 'onInput')).toThrow(/onInput/)
  })

  it('includes the typeof in the error message (helps debugging)', () => {
    expect(() => getId(null, 'test')).toThrow(/Got object/)
    expect(() => getId('str', 'test')).toThrow(/Got string/)
  })

  it('returns the __id from a function with __id (compiled action)', () => {
    const fn = () => { }
    Object.assign(fn, { __id: 'home.setNum1' })
    expect(getId(fn, 'test')).toBe('home.setNum1')
  })

  it('throws when given a function without __id (raw action)', () => {
    const fn = () => { }
    expect(() => getId(fn, 'onInput')).toThrow(/@onewhoknows\/state\/onInput/)
  })
})
