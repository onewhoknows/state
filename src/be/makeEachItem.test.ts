// src/be/makeEachItem.test.ts

import { describe, it, expect } from 'vitest'
import { makeEachItem, makeTemplateEachItem } from './makeEachItem.ts'

type Item = { id: string; name: string; count: number }

describe('makeEachItem — feEachItem() snapshot', () => {
  it('feEachItem() returns the item reference', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const feEachItem = makeEachItem('abc', item, 0)
    expect(feEachItem()).toBe(item)
  })
})

describe('makeEachItem — field access', () => {
  it('feEachItem(field) returns an EachField with correct __id', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const feEachItem = makeEachItem('abc', item, 0)

    const field = feEachItem('name')
    expect(field.__kind).toBe('eachField')
    expect(field.__id).toBe('__each-item__:abc:name')
    expect(field.__eachItemKey).toBe('abc')
    expect(field.__field).toBe('name')
  })

  it('each field gets its own __id derived from the same key', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const feEachItem = makeEachItem('abc', item, 0)

    expect(feEachItem('id').__id).toBe('__each-item__:abc:id')
    expect(feEachItem('name').__id).toBe('__each-item__:abc:name')
    expect(feEachItem('count').__id).toBe('__each-item__:abc:count')
  })

  it('field.get() returns the current value', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const feEachItem = makeEachItem('abc', item, 0)

    expect(feEachItem('id').get()).toBe('abc')
    expect(feEachItem('name').get()).toBe('Alice')
    expect(feEachItem('count').get()).toBe(3)
  })

  it('field.subscribe returns a callable unsubscribe', () => {
    const feEachItem = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 }, 0)
    const unsub = feEachItem('name').subscribe(() => { })
    expect(typeof unsub).toBe('function')
    expect(() => unsub()).not.toThrow()
  })
})

describe('makeEachItem — numeric key values', () => {
  it('works with numeric key values', () => {
    const item = { id: 42, name: 'Bob' }
    const feEachItem = makeEachItem(42, item, 0)
    expect(feEachItem('name').__id).toBe('__each-item__:42:name')
    expect(feEachItem('name').__eachItemKey).toBe(42)
  })
})

describe('makeEachItem — accessor metadata', () => {
  it('exposes __kind "feEachItem" and __eachItemKey', () => {
    const feEachItem = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 }, 0)
    expect(feEachItem.__kind).toBe('feEachItem')
    expect(feEachItem.__eachItemKey).toBe('abc')
  })
})

describe('makeEachItem — __index', () => {
  it('exposes __index on the accessor', () => {
    const feEachItem = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 }, 5)
    expect(feEachItem.__index).toBe(5)
  })

  it('exposes __index on each field', () => {
    const feEachItem = makeEachItem('abc', { id: 'abc', name: 'Alice', count: 3 }, 5)
    expect(feEachItem('id').__index).toBe(5)
    expect(feEachItem('name').__index).toBe(5)
    expect(feEachItem('count').__index).toBe(5)
  })

  it('handles __index 0', () => {
    const feEachItem = makeEachItem('a', { id: 'a', name: 'A', count: 1 }, 0)
    expect(feEachItem.__index).toBe(0)
    expect(feEachItem('name').__index).toBe(0)
  })

  it('works with numeric key + __index together', () => {
    const feEachItem = makeEachItem(42, { id: 42, name: 'Bob' }, 7)
    expect(feEachItem.__index).toBe(7)
    expect(feEachItem('name').__index).toBe(7)
    expect(feEachItem('name').__eachItemKey).toBe(42)
  })
})

describe('makeTemplateEachItem', () => {
  it('uses __KEY__ as the keyValue placeholder', () => {
    const feEachItem = makeTemplateEachItem<Item>()
    const field = feEachItem('name')
    expect(field.__id).toBe('__each-item__:__KEY__:name')
    expect(field.__eachItemKey).toBe('__KEY__')
    expect(field.__field).toBe('name')
  })

  it('all template fields use __KEY__ placeholder', () => {
    const feEachItem = makeTemplateEachItem<Item>()
    expect(feEachItem('id').__id).toBe('__each-item__:__KEY__:id')
    expect(feEachItem('name').__id).toBe('__each-item__:__KEY__:name')
    expect(feEachItem('count').__id).toBe('__each-item__:__KEY__:count')
  })

  it('field.get() returns undefined (template placeholder)', () => {
    const feEachItem = makeTemplateEachItem<Item>()
    expect(feEachItem('name').get()).toBeUndefined()
  })

  it('feEachItem() returns undefined for templates', () => {
    const feEachItem = makeTemplateEachItem<Item>()
    expect(feEachItem()).toBeUndefined()
  })

  it('exposes __kind "feEachItem" and __eachItemKey "__KEY__"', () => {
    const feEachItem = makeTemplateEachItem<Item>()
    expect(feEachItem.__kind).toBe('feEachItem')
    expect(feEachItem.__eachItemKey).toBe('__KEY__')
  })

  it('exposes __index = -1 on the accessor', () => {
    const feEachItem = makeTemplateEachItem<Item>()
    expect(feEachItem.__index).toBe(-1)
  })

  it('exposes __index = -1 on each field', () => {
    const feEachItem = makeTemplateEachItem<Item>()
    expect(feEachItem('id').__index).toBe(-1)
    expect(feEachItem('name').__index).toBe(-1)
    expect(feEachItem('count').__index).toBe(-1)
  })

  it('field.subscribe returns a callable unsubscribe', () => {
    const feEachItem = makeTemplateEachItem<Item>()
    const unsub = feEachItem('name').subscribe(() => { })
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
