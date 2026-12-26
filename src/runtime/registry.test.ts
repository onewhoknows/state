// @vitest-environment jsdom
// src/runtime/registry.test.ts

import { signal } from '../fe/signal.ts'
import { computed } from '../fe/computed.ts'
import { eventListener } from '../fe/eventListener.ts'
import { describe, it, expect, beforeEach } from 'vitest'
import { register, lookup, clearRegistry, unregister, entries } from './registry.ts'
import { signalsByKey } from '../fe/persist/signalsByKey.ts'

beforeEach(() => {
  clearRegistry()
  signalsByKey.clear()
})

// ─── register ────────────────────────────────────────────────────────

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

// ─── lookup ──────────────────────────────────────────────────────────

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

// ─── clearRegistry ───────────────────────────────────────────────────

describe('clearRegistry', () => {
  it('removes all registered values', () => {
    const s = Object.assign(signal(0), { __id: 'x' } as const)
    register({ x: s })
    clearRegistry()
    expect(lookup('x')).toBeUndefined()
  })

  it('leaves the persist map untouched', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    Object.assign(s, { __id: 'test.x' })
    register({ x: s })
    expect(signalsByKey.get('test-key')).toHaveLength(1)

    clearRegistry()

    // clearRegistry is a test utility — doesn't touch persist.
    // persist cleanup happens via unregister.
    expect(signalsByKey.get('test-key')).toHaveLength(1)
  })
})

// ─── entries ─────────────────────────────────────────────────────────

describe('entries', () => {
  it('returns an empty array when registry is empty', () => {
    expect(entries()).toEqual([])
  })

  it('returns all [id, value] pairs', () => {
    const a = Object.assign(signal(0), { __id: 'home.a' } as const)
    const b = Object.assign(signal('hi'), { __id: 'home.b' } as const)
    register({ a, b })

    const result = entries()

    expect(result).toHaveLength(2)
    expect(result).toContainEqual(['home.a', a])
    expect(result).toContainEqual(['home.b', b])
  })

  it('includes signals, computeds, and actions', () => {
    const s = Object.assign(signal(0), { __id: 'home.sig' } as const)
    const c = Object.assign(computed(() => 1), { __id: 'home.comp' } as const)
    const a = Object.assign(eventListener(() => { }), { __id: 'home.act' } as const)
    register({ s, c, a })

    const result = entries()
    expect(result).toHaveLength(3)
    expect(result).toContainEqual(['home.sig', s])
    expect(result).toContainEqual(['home.comp', c])
    expect(result).toContainEqual(['home.act', a])
  })

  it('returns an empty array after clearRegistry', () => {
    const s = Object.assign(signal(0), { __id: 'x' } as const)
    register({ x: s })
    clearRegistry()
    expect(entries()).toEqual([])
  })

  it('excludes unregistered values after unregister', () => {
    const a = Object.assign(signal(0), { __id: 'home.a' } as const)
    const b = Object.assign(signal(1), { __id: 'home.b' } as const)
    register({ a, b })

    unregister('home.a')

    const result = entries()
    expect(result).toHaveLength(1)
    expect(result[0]![0]).toBe('home.b')
    expect(result[0]![1]).toBe(b)
  })

  it('returns a fresh array (mutating the result does not affect the registry)', () => {
    const a = Object.assign(signal(0), { __id: 'home.a' } as const)
    register({ a })

    const result = entries()
    result.push(['fake', a as any])

    expect(entries()).toHaveLength(1)  // unaffected by mutation of the result array
  })
})

// ─── unregister ──────────────────────────────────────────────────────

describe('unregister', () => {
  it('removes a registered signal by id', () => {
    const s = Object.assign(signal(0), { __id: 'test.x' } as const)
    register({ x: s })
    expect(lookup('test.x')).toBe(s)

    unregister('test.x')
    expect(lookup('test.x')).toBeUndefined()
  })

  it('removes a registered computed by id', () => {
    const c = Object.assign(computed(() => 1), { __id: 'test.c' } as const)
    register({ c })
    expect(lookup('test.c')).toBe(c)

    unregister('test.c')
    expect(lookup('test.c')).toBeUndefined()
  })

  it('removes a registered action by id', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'test.a' } as const)
    register({ a })
    expect(lookup('test.a')).toBe(a)

    unregister('test.a')
    expect(lookup('test.a')).toBeUndefined()
  })

  it('is a no-op for unregistered ids', () => {
    expect(() => unregister('nonexistent')).not.toThrow()
  })

  it('also removes from the persist map when the value is a signal', () => {
    const s = signal('', { localStorage: 'test-key' })
    Object.assign(s, { __id: 'test.x' })
    register({ x: s })
    expect(signalsByKey.get('test-key')).toHaveLength(1)

    unregister('test.x')

    expect(signalsByKey.get('test-key')).toBeUndefined()
  })

  it('does not affect persist entries for other signals', () => {
    const a = signal('a', { localStorage: 'key-a' })
    Object.assign(a, { __id: 'test.a' })
    const b = signal('b', { localStorage: 'key-b' })
    Object.assign(b, { __id: 'test.b' })
    register({ a, b })

    unregister('test.a')

    expect(signalsByKey.get('key-a')).toBeUndefined()
    expect(signalsByKey.get('key-b')).toHaveLength(1)
  })

  it('does not touch persist for non-signal values', () => {
    const c = Object.assign(computed(() => 1), { __id: 'test.c' } as const)
    register({ c })

    expect(() => unregister('test.c')).not.toThrow()
    expect(signalsByKey.size).toBe(0)  // no persist entries for computeds
  })
})
