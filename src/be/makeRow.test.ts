// src/be/makeRow.test.ts

import { describe, it, expect } from 'vitest'
import { makeRow, makeTemplateRow } from './makeRow.ts'

type Item = { id: string; name: string; count: number }

describe('makeRow — row() snapshot', () => {
  it('row() returns the item reference', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const row = makeRow('abc', item)
    expect(row()).toBe(item)
  })
})

describe('makeRow — field access', () => {
  it('row(field) returns an EachField with correct __id', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const row = makeRow('abc', item)

    const field = row('name')
    expect(field.__kind).toBe('eachField')
    expect(field.__id).toBe('__row__:abc:name')
    expect(field.__rowKey).toBe('abc')
    expect(field.__field).toBe('name')
  })

  it('each field gets its own __id derived from the same key', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const row = makeRow('abc', item)

    expect(row('id').__id).toBe('__row__:abc:id')
    expect(row('name').__id).toBe('__row__:abc:name')
    expect(row('count').__id).toBe('__row__:abc:count')
  })

  it('field.get() returns the current value', () => {
    const item: Item = { id: 'abc', name: 'Alice', count: 3 }
    const row = makeRow('abc', item)

    expect(row('id').get()).toBe('abc')
    expect(row('name').get()).toBe('Alice')
    expect(row('count').get()).toBe(3)
  })

  it('field.subscribe returns a callable unsubscribe', () => {
    const row = makeRow('abc', { id: 'abc', name: 'Alice', count: 3 })
    const unsub = row('name').subscribe(() => { })
    expect(typeof unsub).toBe('function')
    expect(() => unsub()).not.toThrow()
  })
})

describe('makeRow — numeric key values', () => {
  it('works with numeric key values', () => {
    const item = { id: 42, name: 'Bob' }
    const row = makeRow(42, item)
    expect(row('name').__id).toBe('__row__:42:name')
    expect(row('name').__rowKey).toBe(42)
  })
})

describe('makeRow — accessor metadata', () => {
  it('exposes __kind "row" and __rowKey', () => {
    const row = makeRow('abc', { id: 'abc', name: 'Alice', count: 3 })
    expect(row.__kind).toBe('row')
    expect(row.__rowKey).toBe('abc')
  })
})

describe('makeTemplateRow', () => {
  it('uses __KEY__ as the keyValue placeholder', () => {
    const row = makeTemplateRow<Item>()
    const field = row('name')
    expect(field.__id).toBe('__row__:__KEY__:name')
    expect(field.__rowKey).toBe('__KEY__')
    expect(field.__field).toBe('name')
  })

  it('all template fields use __KEY__ placeholder', () => {
    const row = makeTemplateRow<Item>()
    expect(row('id').__id).toBe('__row__:__KEY__:id')
    expect(row('name').__id).toBe('__row__:__KEY__:name')
    expect(row('count').__id).toBe('__row__:__KEY__:count')
  })

  it('field.get() returns undefined (template placeholder)', () => {
    const row = makeTemplateRow<Item>()
    expect(row('name').get()).toBeUndefined()
  })

  it('row() returns undefined for templates', () => {
    const row = makeTemplateRow<Item>()
    expect(row()).toBeUndefined()
  })

  it('exposes __kind "row" and __rowKey "__KEY__"', () => {
    const row = makeTemplateRow<Item>()
    expect(row.__kind).toBe('row')
    expect(row.__rowKey).toBe('__KEY__')
  })

  it('field.subscribe returns a callable unsubscribe', () => {
    const row = makeTemplateRow<Item>()
    const unsub = row('name').subscribe(() => { })
    expect(typeof unsub).toBe('function')
    expect(() => unsub()).not.toThrow()
  })
})
