// src/ssr/serialize.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { serializeState, stateToJSON } from './serialize.ts'
import { register, clearRegistry } from '../runtime/registry.ts'
import { signal } from '../fe/signal.ts'
import { computed } from '../fe/computed.ts'
import { eventListener } from '../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
})

describe('serializeState — basic', () => {
  it('returns signal values by id', () => {
    const s = Object.assign(signal(42), { __id: 'home.num' } as const)
    register({ num: s })
    expect(serializeState()).toEqual({ 'home.num': 42 })
  })

  it('handles multiple signals', () => {
    const a = Object.assign(signal(1), { __id: 'home.a' } as const)
    const b = Object.assign(signal('hi'), { __id: 'home.b' } as const)
    register({ a, b })
    expect(serializeState()).toEqual({ 'home.a': 1, 'home.b': 'hi' })
  })

  it('returns an empty object for an empty registry', () => {
    expect(serializeState()).toEqual({})
  })
})

describe('serializeState — filtering', () => {
  it('excludes computeds', () => {
    const num = Object.assign(signal(0), { __id: 'home.num' } as const)
    const doubled = Object.assign(computed(() => num.get() * 2), { __id: 'home.doubled' } as const)
    register({ num, doubled })

    expect(serializeState()).toEqual({ 'home.num': 0 })
    expect('home.doubled' in serializeState()).toBe(false)
  })

  it('excludes actions', () => {
    const fn = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ fn })
    expect(serializeState()).toEqual({})
  })

  it('mixes signals with computeds and actions correctly', () => {
    const a = Object.assign(signal(1), { __id: 'home.a' } as const)
    const b = Object.assign(computed(() => a.get() * 2), { __id: 'home.b' } as const)
    const c = Object.assign(eventListener(() => { }), { __id: 'home.c' } as const)
    register({ a, b, c })

    expect(serializeState()).toEqual({ 'home.a': 1 })
  })
})

describe('stateToJSON — basic', () => {
  it('returns a JSON string', () => {
    const s = Object.assign(signal(42), { __id: 'home.num' } as const)
    register({ num: s })
    expect(stateToJSON()).toBe('{"home.num":42}')
  })

  it('returns {} for an empty registry', () => {
    expect(stateToJSON()).toBe('{}')
  })

  it('produces valid JSON that round-trips', () => {
    const a = Object.assign(signal(1), { __id: 'home.a' } as const)
    const b = Object.assign(signal('hello'), { __id: 'home.b' } as const)
    const c = Object.assign(signal({ nested: true }), { __id: 'home.c' } as const)
    register({ a, b, c })

    const json = stateToJSON()
    expect(JSON.parse(json)).toEqual({
      'home.a': 1,
      'home.b': 'hello',
      'home.c': { nested: true },
    })
  })
})

describe('stateToJSON — HTML safety', () => {
  it('escapes < in signal values to prevent </script> injection', () => {
    const s = Object.assign(
      signal('</script><script>alert(1)</script>'),
      { __id: 'home.x' } as const,
    )
    register({ x: s })

    const json = stateToJSON()
    expect(json).not.toContain('</script>')
    expect(json).not.toContain('<script>')
    expect(json).toContain('\\u003c/script>')
  })

  it('escaped JSON still parses back to the original value', () => {
    const original = 'a<b>c</b>'
    const s = Object.assign(signal(original), { __id: 'home.x' } as const)
    register({ x: s })

    const parsed = JSON.parse(stateToJSON()) as Record<string, unknown>
    expect(parsed['home.x']).toBe(original)
  })

  it('handles values with no < characters', () => {
    const s = Object.assign(signal('plain'), { __id: 'home.x' } as const)
    register({ x: s })
    expect(stateToJSON()).toBe('{"home.x":"plain"}')
  })
})
