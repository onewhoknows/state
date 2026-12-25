// src/be/each/validateKeys.test.ts

import { describe, it, expect } from 'vitest'
import { validateKeys } from './validateKeys.ts'

describe('validateKeys — passes', () => {
  it('accepts unique string keys', () => {
    expect(() => validateKeys([{ id: 'a' }, { id: 'b' }], 'id')).not.toThrow()
  })

  it('accepts unique numeric keys', () => {
    expect(() => validateKeys([{ id: 1 }, { id: 2 }], 'id')).not.toThrow()
  })

  it('accepts boolean keys', () => {
    expect(() => validateKeys([{ id: false }, { id: true }], 'id')).not.toThrow()
  })

  it('accepts numeric zero as a key', () => {
    expect(() => validateKeys([{ id: 0 }, { id: 1 }], 'id')).not.toThrow()
  })

  it('accepts empty list', () => {
    expect(() => validateKeys([], 'id')).not.toThrow()
  })

  it('accepts single item', () => {
    expect(() => validateKeys([{ id: 'a' }], 'id')).not.toThrow()
  })
})

describe('validateKeys — throws', () => {
  it('throws on duplicate string keys', () => {
    expect(() => validateKeys([{ id: 'a' }, { id: 'a' }], 'id'))
      .toThrow(/duplicate key "a"/)
  })

  it('throws on duplicate numeric keys (after String conversion)', () => {
    expect(() => validateKeys([{ id: 1 }, { id: 1 }], 'id'))
      .toThrow(/duplicate key "1"/)
  })

  it('throws on undefined key value', () => {
    expect(() => validateKeys([{ id: undefined }], 'id'))
      .toThrow(/missing a value for key field "id"/)
  })

  it('throws on null key value', () => {
    expect(() => validateKeys([{ id: null }], 'id'))
      .toThrow(/missing a value for key field "id"/)
  })

  it('throws on empty string key value', () => {
    expect(() => validateKeys([{ id: '' }], 'id'))
      .toThrow(/missing a value for key field "id"/)
  })

  it('throws when an item is missing the key field entirely', () => {
    expect(() => validateKeys([{}], 'id'))
      .toThrow(/missing a value for key field "id"/)
  })

  it('names the key field in the duplicate error message', () => {
    expect(() => validateKeys(
      [{ otherField: 'a' }, { otherField: 'a' }],
      'otherField',
    )).toThrow(/duplicate key "a" for field "otherField"/)
  })
})

describe('validateKeys — caching', () => {
  it('caches validation result for the same array reference', () => {
    const items = [{ id: 'a' }, { id: 'b' }]
    expect(() => validateKeys(items, 'id')).not.toThrow()
    expect(() => validateKeys(items, 'id')).not.toThrow()
  })

  it('re-validates when the same array is validated for a different key field', () => {
    const items = [{ id: 'a', code: 'x' }, { id: 'b', code: 'y' }]
    expect(() => validateKeys(items, 'id')).not.toThrow()
    expect(() => validateKeys(items, 'code')).not.toThrow()
  })

  it('validates a new array reference even if content is identical', () => {
    const items1 = [{ id: 'a' }, { id: 'a' }]
    expect(() => validateKeys(items1, 'id')).toThrow(/duplicate key/)
    const items2 = [{ id: 'a' }, { id: 'a' }]
    expect(() => validateKeys(items2, 'id')).toThrow(/duplicate key/)
  })

  it('does not cache on validation failure — retry still throws', () => {
    const items = [{ id: 'a' }, { id: 'a' }]
    expect(() => validateKeys(items, 'id')).toThrow()
    expect(() => validateKeys(items, 'id')).toThrow()
  })

  it('revalidates when array content changes via new reference', () => {
    const items1 = [{ id: 'a' }, { id: 'b' }]
    expect(() => validateKeys(items1, 'id')).not.toThrow()

    const items2 = [{ id: 'a' }, { id: 'a' }]
    expect(() => validateKeys(items2, 'id')).toThrow(/duplicate key/)
  })

  it('cache hit does not re-run validation (missing key would throw if re-checked)', () => {
    const items = [{ id: 'a' }]
    validateKeys(items, 'id')  // caches success

    // Mutate the array in place — violates signal immutability, but the cache
    // would otherwise catch this. Confirms the cache is actually hit.
    items[0]!.id = '' as string  // would fail validation if re-checked
    expect(() => validateKeys(items, 'id')).not.toThrow()  // cache hit — no re-check
  })
})