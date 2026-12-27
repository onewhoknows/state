// src/be/makeEachItem.test.ts

import { describe, it, expect } from 'vitest'
import { makeEachItem, makeTemplateEachItem } from './makeEachItem.ts'

type Item = { id: string; name: string; count: number }

describe('makeEachItem — row() snapshot', () => {
  it('row() returns the item reference', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const row = makeEachItem('abc', item, 0)
    expect(row()).toBe(item)
  })
})

describe('makeEachItem — field access', () => {
  it('row(field) returns an EachField with correct __id', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const row = makeEachItem('abc', item, 0)

    const field = row('name')
    expect(field.__kind).toBe('eachField')
    expect(field.__id).toBe('__each-item__:abc:name')
    expect(field.__eachItemKey).toBe('abc')
    expect(field.__field).toBe('name')
  })

  it('each field gets its own __id derived from the same key', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const row = makeEachItem('abc', item, 0)

    expect(row('id').__id).toBe('__each-item__:abc:id')
    expect(row('name').__id).toBe('__each-item__:abc:name')
    expect(row('count').__id).toBe('__each-item__:abc:count')
  })

  it('field.get() returns the current value', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const row = makeEachItem('abc', item, 0)

    expect(row('id').get()).toBe('abc')
    expect(row('name').get()).toBe('Alice')
    expect(row('count').get()).toBe(3)
  })

  it('field.subscribe returns a callable unsubscribe', () => {
    const row = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 }, 0)
    const unsub = row('name').subscribe(() => { })
    expect(typeof unsub).toBe('function')
    expect(() => unsub()).not.toThrow()
  })
})

describe('makeEachItem — numeric key values', () => {
  it('works with numeric key values', () => {
    const item = { id: 42, name: 'Bob' }
    const row = makeEachItem(42, item, 0)
    expect(row('name').__id).toBe('__each-item__:42:name')
    expect(row('name').__eachItemKey).toBe(42)
  })
})

describe('makeEachItem — accessor metadata', () => {
  it('exposes __kind "row" and __eachItemKey', () => {
    const row = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 }, 0)
    expect(row.__kind).toBe('row')
    expect(row.__eachItemKey).toBe('abc')
  })
})

describe('makeEachItem — _index', () => {
  it('exposes _index on the accessor', () => {
    const row = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 }, 5)
    expect(row._index).toBe(5)
  })

  it('exposes _index on each field', () => {
    const row = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 }, 5)
    expect(row('id')._index).toBe(5)
    expect(row('name')._index).toBe(5)
    expect(row('count')._index).toBe(5)
  })

  it('handles _index 0', () => {
    const row = makeEachItem('a', { id: 'a', name: 'A', count: 1 }, 0)
    expect(row._index).toBe(0)
    expect(row('name')._index).toBe(0)
  })

  it('works with numeric key + _index together', () => {
    const row = makeEachItem(42, { id: 42, name: 'Bob' }, 7)
    expect(row._index).toBe(7)
    expect(row('name')._index).toBe(7)
    expect(row('name').__eachItemKey).toBe(42)
  })
})

describe('makeTemplateEachItem', () => {
  it('uses __KEY__ as the keyValue placeholder', () => {
    const row = makeTemplateEachItem<Item>()
    const field = row('name')
    expect(field.__id).toBe('__each-item__:__KEY__:name')
    expect(field.__eachItemKey).toBe('__KEY__')
    expect(field.__field).toBe('name')
  })

  it('all template fields use __KEY__ placeholder', () => {
    const row = makeTemplateEachItem<Item>()
    expect(row('id').__id).toBe('__each-item__:__KEY__:id')
    expect(row('name').__id).toBe('__each-item__:__KEY__:name')
    expect(row('count').__id).toBe('__each-item__:__KEY__:count')
  })

  it('field.get() returns undefined (template placeholder)', () => {
    const row = makeTemplateEachItem<Item>()
    expect(row('name').get()).toBeUndefined()
  })

  it('row() returns undefined for templates', () => {
    const row = makeTemplateEachItem<Item>()
    expect(row()).toBeUndefined()
  })

  it('exposes __kind "row" and __eachItemKey "__KEY__"', () => {
    const row = makeTemplateEachItem<Item>()
    expect(row.__kind).toBe('row')
    expect(row.__eachItemKey).toBe('__KEY__')
  })

  it('exposes _index = -1 on the accessor', () => {
    const row = makeTemplateEachItem<Item>()
    expect(row._index).toBe(-1)
  })

  it('exposes _index = -1 on each field', () => {
    const row = makeTemplateEachItem<Item>()
    expect(row('id')._index).toBe(-1)
    expect(row('name')._index).toBe(-1)
    expect(row('count')._index).toBe(-1)
  })

  it('field.subscribe returns a callable unsubscribe', () => {
    const row = makeTemplateEachItem<Item>()
    const unsub = row('name').subscribe(() => { })
    expect(typeof unsub).toBe('function')
    expect(() => unsub()).not.toThrow()
  })
})

describe('EachField.untrack', () => {
  it('returns the same value as get()', () => {
    const eachItem = makeEachItem('a', { id: 'a', name: 'Alice' }, 0)
    const field = eachItem('name')
    expect(field.untrack()).toBe('Alice')
    expect(field.untrack()).toBe(field.get())
  })

  it('works for template fields (returns undefined)', () => {
    const eachItem = makeTemplateEachItem<{ id: string; name: string }>()
    const field = eachItem('name')
    expect(field.untrack()).toBeUndefined()
  })
})
