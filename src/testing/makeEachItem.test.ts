// src/testing/makeEachItem.test.ts

import { describe, it, expect } from 'vitest'
import { makeEachItem } from './makeEachItem.ts'

type Item = { id: string; name: string; count: number }

describe('makeEachItem — accessor basics', () => {
  it('returns a callable accessor', () => {
    const accessor = makeEachItem('a', { id: 'a', name: 'Alice', count: 1 })
    expect(typeof accessor).toBe('function')
  })

  it('exposes __kind "feEachItem"', () => {
    const accessor = makeEachItem('a', { id: 'a', name: 'Alice', count: 1 })
    expect(accessor.__kind).toBe('feEachItem')
  })

  it('exposes __eachItemKey equal to the key value', () => {
    const accessor = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 1 })
    expect(accessor.__eachItemKey).toBe('abc')
  })

  it('exposes __index defaulting to 0', () => {
    const accessor = makeEachItem('a', { id: 'a', name: 'Alice', count: 1 })
    expect(accessor.__index).toBe(0)
  })

  it('accepts an index override', () => {
    const accessor = makeEachItem('a', { id: 'a', name: 'Alice', count: 1 }, 5)
    expect(accessor.__index).toBe(5)
  })
})

describe('makeEachItem — row() snapshot', () => {
  it('row() returns the item reference (no copy)', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const accessor = makeEachItem('abc', item)
    expect(accessor()).toBe(item)
  })

  it('row() returns the same object across calls', () => {
    const item: Item = { id: 'a', name: 'Alice', count: 1 }
    const accessor = makeEachItem('a', item)
    expect(accessor()).toBe(accessor())
  })
})

describe('makeEachItem — field access', () => {
  it('row(field) returns an EachField with correct metadata', () => {
    const accessor = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 })

    const field = accessor('name')
    expect(field.__kind).toBe('eachField')
    expect(field.__id).toBe('__each-item__:abc:name')
    expect(field.__eachItemKey).toBe('abc')
    expect(field.__field).toBe('name')
    expect(field.__index).toBe(0)
  })

  it('each field gets its own __id derived from the same key', () => {
    const accessor = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 })

    expect(accessor('id').__id).toBe('__each-item__:abc:id')
    expect(accessor('name').__id).toBe('__each-item__:abc:name')
    expect(accessor('count').__id).toBe('__each-item__:abc:count')
  })

  it('field.get() returns the value', () => {
    const accessor = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 })

    expect(accessor('id').get()).toBe('abc')
    expect(accessor('name').get()).toBe('Alice')
    expect(accessor('count').get()).toBe(3)
  })

  it('field.untrack() returns the same value as get()', () => {
    const accessor = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 })

    expect(accessor('name').untrack()).toBe('Alice')
    expect(accessor('name').untrack()).toBe(accessor('name').get())
  })

  it('field.subscribe returns a callable unsubscribe', () => {
    const accessor = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 })
    const unsub = accessor('name').subscribe(() => { })
    expect(typeof unsub).toBe('function')
    expect(() => unsub()).not.toThrow()
  })

  it('field exposes the same __index as the accessor', () => {
    const accessor = makeEachItem('a', { id: 'a', name: 'Alice', count: 1 }, 4)
    expect(accessor('name').__index).toBe(4)
  })
})

describe('makeEachItem — numeric key values', () => {
  it('works with numeric key values', () => {
    const item = { id: 42, name: 'Bob' }
    const accessor = makeEachItem(42, item)

    expect(accessor.__eachItemKey).toBe(42)
    expect(accessor('name').__id).toBe('__each-item__:42:name')
    expect(accessor('name').__eachItemKey).toBe(42)
  })

  it('preserves the numeric key type (does not stringify)', () => {
    const accessor = makeEachItem(42, { id: 42, name: 'Bob' })
    expect(typeof accessor.__eachItemKey).toBe('number')
  })
})

describe('makeEachItem — multiple field types', () => {
  it('handles string, number, and boolean field values', () => {
    const accessor = makeEachItem('a', {
      id: 'a',
      name: 'Alice',
      count: 5,
      active: true,
    })

    expect(accessor('name').get()).toBe('Alice')
    expect(accessor('count').get()).toBe(5)
    expect(accessor('active').get()).toBe(true)
  })
})
