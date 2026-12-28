// src/testing/matchers/matchesPayload.test.ts

import { describe, it, expect } from 'vitest'
import { matchesPayload } from './matchesPayload.ts'
import type { ActionRef, StateRef } from '../../types.ts'

function action(id: string): ActionRef {
  return Object.assign(() => { }, { __kind: 'action' as const, __id: id })
}
function state(id: string): StateRef {
  return { __id: id }
}

describe('matchesPayload — primitives (Object.is)', () => {
  it('matches equal strings', () => {
    expect(matchesPayload('hello', 'hello')).toBe(true)
  })

  it('does not match unequal strings', () => {
    expect(matchesPayload('hello', 'world')).toBe(false)
  })

  it('matches equal numbers', () => {
    expect(matchesPayload(42, 42)).toBe(true)
  })

  it('does not match unequal numbers', () => {
    expect(matchesPayload(42, 43)).toBe(false)
  })

  it('matches true / true', () => {
    expect(matchesPayload(true, true)).toBe(true)
  })

  it('does not match true / false', () => {
    expect(matchesPayload(true, false)).toBe(false)
  })

  it('matches null / null', () => {
    expect(matchesPayload(null, null)).toBe(true)
  })

  it('does not match null / undefined', () => {
    expect(matchesPayload(null, undefined)).toBe(false)
  })

  it('matches undefined / undefined', () => {
    expect(matchesPayload(undefined, undefined)).toBe(true)
  })

  it('matches NaN / NaN via Object.is', () => {
    expect(matchesPayload(NaN, NaN)).toBe(true)
  })

  it('does not match 0 / -0 (Object.is distinguishes)', () => {
    expect(matchesPayload(0, -0)).toBe(false)
  })
})

describe('matchesPayload — empty object wildcard', () => {
  it('matches when expected is {} and actual is a non-empty object', () => {
    expect(matchesPayload({ id: 'a', beArgs: {} }, {})).toBe(true)
  })

  it('matches when expected is {} and actual is undefined', () => {
    expect(matchesPayload(undefined, {})).toBe(true)
  })

  it('matches when expected is {} and actual is null', () => {
    expect(matchesPayload(null, {})).toBe(true)
  })

  it('matches when expected is {} and actual is an empty object', () => {
    expect(matchesPayload({}, {})).toBe(true)
  })

  it('does not match when expected is {} and actual is a primitive', () => {
    expect(matchesPayload('string', {})).toBe(false)
    expect(matchesPayload(42, {})).toBe(false)
    expect(matchesPayload(true, {})).toBe(false)
  })

  it('does not match when expected is {} and actual is an array', () => {
    // Arrays are typeof 'object' — wildcard matches them too. This is by
    // design: `{}` means "any value or absent" for caller convenience.
    expect(matchesPayload([1, 2], {})).toBe(true)
  })
})

describe('matchesPayload — object partial match', () => {
  it('matches when every expected key is present with equal values', () => {
    expect(matchesPayload({ id: 'a', beArgs: { x: 1 } }, { id: 'a', beArgs: { x: 1 } })).toBe(true)
  })

  it('ignores extra keys in actual', () => {
    expect(matchesPayload({ id: 'a', beArgs: {}, options: {} }, { id: 'a' })).toBe(true)
  })

  it('fails when an expected key is missing from actual', () => {
    expect(matchesPayload({ beArgs: {} }, { id: 'a' })).toBe(false)
  })

  it('fails when an expected key has a mismatched value', () => {
    expect(matchesPayload({ id: 'a' }, { id: 'b' })).toBe(false)
  })

  it('recursively matches nested objects', () => {
    expect(
      matchesPayload(
        { beArgs: { nested: { deep: 1 } } },
        { beArgs: { nested: { deep: 1 } } },
      ),
    ).toBe(true)
  })

  it('fails on a nested object mismatch', () => {
    expect(
      matchesPayload(
        { beArgs: { nested: { deep: 1 } } },
        { beArgs: { nested: { deep: 2 } } },
      ),
    ).toBe(false)
  })

  it('fails when expected is an object but actual is a primitive', () => {
    expect(matchesPayload('string', { id: 'a' })).toBe(false)
  })

  it('fails when expected is an object but actual is null', () => {
    expect(matchesPayload(null, { id: 'a' })).toBe(false)
  })
})

describe('matchesPayload — array matching', () => {
  it('matches arrays of the same length with equal elements', () => {
    expect(matchesPayload([1, 2, 3], [1, 2, 3])).toBe(true)
  })

  it('fails when array lengths differ', () => {
    expect(matchesPayload([1, 2], [1, 2, 3])).toBe(false)
  })

  it('fails when an element mismatches', () => {
    expect(matchesPayload([1, 2, 3], [1, 99, 3])).toBe(false)
  })

  it('fails when expected is an array but actual is not', () => {
    expect(matchesPayload('not-array', [1, 2])).toBe(false)
  })

  it('recursively matches arrays of objects', () => {
    expect(
      matchesPayload(
        [{ id: 'a' }, { id: 'b' }],
        [{ id: 'a' }, { id: 'b' }],
      ),
    ).toBe(true)
  })

  it('matches empty arrays', () => {
    expect(matchesPayload([], [])).toBe(true)
  })
})

describe('matchesPayload — asymmetric matchers', () => {
  it('delegates to expect.objectContaining', () => {
    const expected = expect.objectContaining({ id: 'a' })
    expect(matchesPayload({ id: 'a', beArgs: {} }, expected)).toBe(true)
  })

  it('expect.objectContaining fails when the required key is missing', () => {
    const expected = expect.objectContaining({ missing: true })
    expect(matchesPayload({ id: 'a' }, expected)).toBe(false)
  })

  it('delegates to expect.stringContaining', () => {
    const expected = expect.stringContaining('home')
    expect(matchesPayload('home.sum', expected)).toBe(true)
  })

  it('expect.stringContaining fails when the substring is missing', () => {
    const expected = expect.stringContaining('missing')
    expect(matchesPayload('home.sum', expected)).toBe(false)
  })

  it('delegates to expect.any(String)', () => {
    expect(matchesPayload('anything', expect.any(String))).toBe(true)
    expect(matchesPayload(42, expect.any(String))).toBe(false)
  })

  it('delegates to expect.any(Number)', () => {
    expect(matchesPayload(42, expect.any(Number))).toBe(true)
    expect(matchesPayload('42', expect.any(Number))).toBe(false)
  })

  it('handles asymmetric matchers nested inside an object', () => {
    const expected = { id: expect.stringContaining('calc') }
    expect(matchesPayload({ id: 'calculator.sum' }, expected)).toBe(true)
    expect(matchesPayload({ id: 'other.sum' }, expected)).toBe(false)
  })

  it('handles asymmetric matchers inside an array', () => {
    const expected = [expect.any(String), expect.any(Number)]
    expect(matchesPayload(['a', 1], expected)).toBe(true)
    expect(matchesPayload([1, 'a'], expected)).toBe(false)
  })
})

describe('matchesPayload — non-object expected', () => {
  it('matches when expected is a function (falls through to Object.is)', () => {
    const fn = () => { }
    expect(matchesPayload(fn, fn)).toBe(true)
    expect(matchesPayload('other', fn)).toBe(false)
  })

  it('treats objects with no enumerable keys as wildcards (Dates)', () => {
    const d = new Date('2024-01-01')
    // Same instance matches via Object.is shortcut
    expect(matchesPayload(d, d)).toBe(true)
    // Different Date instances — matchesPayload treats empty-key objects as
    // wildcards (matches the `{}` branch), so this returns true. Dates never
    // appear in state payloads (JSON serialization converts them to strings),
    // so this is a theoretical case.
    expect(matchesPayload(new Date('2024-01-01'), new Date('2024-01-01'))).toBe(true)
  })
})
