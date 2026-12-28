// @vitest-environment jsdom
// src/testing/getSetText.test.ts

import { describe, it, expect } from 'vitest'
import { getSetText } from './getSetText.ts'

describe('getSetText — vnode input', () => {
  it('reads the signal id from a vnode', () => {
    const vnode: any = {
      tag: 'span',
      props: { 'data-state-text': 'home.sum' },
      children: [],
    }
    expect(getSetText(vnode)).toBe('home.sum')
  })

  it('reads a per-row signal id (__each-item__ prefix)', () => {
    const vnode: any = {
      tag: 'span',
      props: { 'data-state-text': '__each-item__:a:name' },
      children: [],
    }
    expect(getSetText(vnode)).toBe('__each-item__:a:name')
  })

  it('returns null when the attribute is absent', () => {
    const vnode: any = { tag: 'span', props: {}, children: [] }
    expect(getSetText(vnode)).toBeNull()
  })

  it('returns null when a non-string prop value is present', () => {
    const vnode: any = { tag: 'span', props: { 'data-state-text': 42 }, children: [] }
    expect(getSetText(vnode)).toBeNull()
  })

  it('returns empty string when the attribute is present but empty', () => {
    const vnode: any = { tag: 'span', props: { 'data-state-text': '' }, children: [] }
    expect(getSetText(vnode)).toBe('')
  })
})

describe('getSetText — DOM element input', () => {
  it('reads the signal id from an Element', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.sum')
    expect(getSetText(el)).toBe('home.sum')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('span')
    expect(getSetText(el)).toBeNull()
  })
})

describe('getSetText — value forms', () => {
  it('does not parse the value as JSON (returns the raw string)', () => {
    // Unlike payload getters (getOnEvent etc.), data-state-text holds a
    // signal id string — not JSON. `"home.sum"` stays as-is, not stripped.
    const vnode: any = {
      tag: 'span',
      props: { 'data-state-text': '"home.sum"' },
      children: [],
    }
    expect(getSetText(vnode)).toBe('"home.sum"')
  })

  it('returns null on a vnode missing the props field entirely', () => {
    const vnode: any = { tag: 'span', children: [] }
    expect(getSetText(vnode)).toBeNull()
  })
})
