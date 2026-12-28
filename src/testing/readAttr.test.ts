// @vitest-environment jsdom
// src/testing/readAttr.test.ts

import { describe, it, expect } from 'vitest'
import { readAttr } from './readAttr.ts'

describe('readAttr — DOM Element input', () => {
  it('returns the attribute value from an Element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-text', 'home.num1')
    expect(readAttr(el, 'data-state-text')).toBe('home.num1')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(readAttr(el, 'data-state-text')).toBeNull()
  })

  it('returns empty string when the attribute is present with empty value', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-click', '')
    expect(readAttr(el, 'data-state-on-click')).toBe('')
  })
})

describe('readAttr — Vnode input', () => {
  it('returns the string prop value from a Vnode', () => {
    const vnode = { tag: 'div', props: { 'data-state-text': 'home.num1' }, children: [] }
    expect(readAttr(vnode as any, 'data-state-text')).toBe('home.num1')
  })

  it('returns null when the prop is absent', () => {
    const vnode = { tag: 'div', props: {}, children: [] }
    expect(readAttr(vnode as any, 'data-state-text')).toBeNull()
  })

  it('returns null when the prop value is a number', () => {
    const vnode = { tag: 'div', props: { 'data-state-text': 42 }, children: [] }
    expect(readAttr(vnode as any, 'data-state-text')).toBeNull()
  })

  it('returns null when the prop value is an object', () => {
    const vnode = { tag: 'div', props: { 'data-state-text': { a: 1 } }, children: [] }
    expect(readAttr(vnode as any, 'data-state-text')).toBeNull()
  })

  it('returns null when the prop value is a boolean', () => {
    const vnode = { tag: 'div', props: { 'data-state-text': true }, children: [] }
    expect(readAttr(vnode as any, 'data-state-text')).toBeNull()
  })

  it('returns null when the prop value is a function', () => {
    const vnode = { tag: 'div', props: { 'data-state-text': () => { } }, children: [] }
    expect(readAttr(vnode as any, 'data-state-text')).toBeNull()
  })

  it('handles a Vnode with no props field', () => {
    const vnode = { tag: 'div', children: [] }
    expect(readAttr(vnode as any, 'data-state-text')).toBeNull()
  })
})

describe('readAttr — Element detection', () => {
  it('treats any object with getAttribute as an Element', () => {
    const fakeEl = {
      getAttribute: (name: string) => (name === 'x' ? 'y' : null),
    }
    expect(readAttr(fakeEl as any, 'x')).toBe('y')
    expect(readAttr(fakeEl as any, 'other')).toBeNull()
  })

  it('prefers Element path when both getAttribute and props exist', () => {
    // A malformed object with both fields — Element detection wins
    const hybrid = {
      getAttribute: () => 'from-getAttribute',
      props: { 'data-state-text': 'from-props' },
    }
    expect(readAttr(hybrid as any, 'data-state-text')).toBe('from-getAttribute')
  })
})
