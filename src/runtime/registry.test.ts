// @vitest-environment jsdom
// src/runtime/registry.test.ts

import { signal } from '../fe/signal.ts'
import { describe, it, expect, beforeEach } from 'vitest'
import { register, lookup, clearRegistry, entries, unregister } from './registry.ts'

beforeEach(() => {
  clearRegistry()
})

describe('register', () => {
  it('registers values by their __id', () => {
    const s = Object.assign(signal(0), { __id: 'home.num1' } as const)
    register({ num1: s })
    expect(lookup('home.num1')).toBe(s)
  })

  it('registers multiple values in one call', () => {
    const a = Object.assign(signal(0), { __id: 'home.a' } as const)
    const b = Object.assign(signal('hi'), { __id: 'home.b' } as const)
    register({ a, b })
    expect(lookup('home.a')).toBe(a)
    expect(lookup('home.b')).toBe(b)
  })

  it('skips values without __id (raw signals)', () => {
    const s = signal(0)
    register({ num1: s })
    expect(lookup('home.num1')).toBeUndefined()
  })

  it('skips values with non-string __id', () => {
    const s = Object.assign(signal(0), { __id: 123 as unknown as string } as const)
    register({ num1: s })
    expect(lookup('home.num1')).toBeUndefined()
  })

  it('handles empty state object', () => {
    expect(() => register({})).not.toThrow()
  })

  it('overwrites previous registration for the same id', () => {
    const a = Object.assign(signal(0), { __id: 'home.x' } as const)
    const b = Object.assign(signal(1), { __id: 'home.x' } as const)
    register({ a })
    register({ b })
    expect(lookup('home.x')).toBe(b)
  })
})

describe('lookup', () => {
  it('returns undefined for unregistered ids', () => {
    expect(lookup('nonexistent')).toBeUndefined()
  })

  it('returns the exact object that was registered', () => {
    const s = Object.assign(signal(42), { __id: 'home.x' } as const)
    register({ x: s })
    expect(lookup('home.x')).toBe(s)
  })
})

describe('clearRegistry', () => {
  it('removes all registered values', () => {
    const s = Object.assign(signal(0), { __id: 'x' } as const)
    register({ x: s })
    clearRegistry()
    expect(lookup('x')).toBeUndefined()
  })
})

describe('entries', () => {
  it('returns all registered [id, value] pairs', () => {
    const a = Object.assign(signal(0), { __id: 'home.a' } as const)
    const b = Object.assign(signal('hi'), { __id: 'home.b' } as const)
    register({ a, b })

    const result = entries()

    expect(result).toHaveLength(2)
    expect(result).toContainEqual(['home.a', a])
    expect(result).toContainEqual(['home.b', b])
  })

  it('returns an empty array when nothing is registered', () => {
    expect(entries()).toEqual([])
  })
})

describe('unregister', () => {
  it('removes a registered value by id', () => {
    const s = Object.assign(signal(0), { __id: 'test.x' } as const)
    register({ x: s })
    expect(lookup('test.x')).toBe(s)

    unregister('test.x')
    expect(lookup('test.x')).toBeUndefined()
  })

  it('is a no-op for unregistered ids', () => {
    expect(() => unregister('nonexistent')).not.toThrow()
  })
})
