// @vitest-environment jsdom
// src/runtime/wire/wireEach/substituteKey.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { substituteKey } from './substituteKey.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('substituteKey', () => {
  it('replaces __KEY__ in attribute values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-each-item', '__KEY__')
    substituteKey(el, 'abc')
    expect(el.getAttribute('data-each-item')).toBe('abc')
  })

  it('replaces __KEY__ within longer attribute values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-text', '__each-item__:__KEY__:name')
    substituteKey(el, 'abc')
    expect(el.getAttribute('data-state-text')).toBe('__each-item__:abc:name')
  })

  it('replaces multiple __KEY__ occurrences in the same attribute', () => {
    const el = document.createElement('div')
    el.setAttribute('data-x', '__KEY__-__KEY__-__KEY__')
    substituteKey(el, 'z')
    expect(el.getAttribute('data-x')).toBe('z-z-z')
  })

  it('replaces __KEY__ across multiple attributes', () => {
    const el = document.createElement('div')
    el.setAttribute('data-each-item', '__KEY__')
    el.setAttribute('data-state-text', '__each-item__:__KEY__:name')
    substituteKey(el, 'abc')
    expect(el.getAttribute('data-each-item')).toBe('abc')
    expect(el.getAttribute('data-state-text')).toBe('__each-item__:abc:name')
  })

  it('skips attributes without __KEY__', () => {
    const el = document.createElement('div')
    el.setAttribute('class', 'foo')
    el.setAttribute('id', 'bar')
    substituteKey(el, 'abc')
    expect(el.getAttribute('class')).toBe('foo')
    expect(el.getAttribute('id')).toBe('bar')
  })

  it('skips empty attribute values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-x', '')
    substituteKey(el, 'abc')
    expect(el.getAttribute('data-x')).toBe('')
  })

  it('does nothing when element has no attributes', () => {
    const el = document.createElement('div')
    expect(() => substituteKey(el, 'abc')).not.toThrow()
  })
})
