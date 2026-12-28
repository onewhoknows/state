// @vitest-environment jsdom
// src/testing/getSetHtml.test.ts

import { describe, it, expect } from 'vitest'
import { getSetHtml } from './getSetHtml.ts'

describe('getSetHtml — vnode input', () => {
  it('reads the signal id from a vnode', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-html': 'home.content' },
      children: [],
    }
    expect(getSetHtml(vnode)).toBe('home.content')
  })

  it('reads a per-row signal id (__each-item__ prefix)', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-html': '__each-item__:a:body' },
      children: [],
    }
    expect(getSetHtml(vnode)).toBe('__each-item__:a:body')
  })

  it('returns null when the attribute is absent', () => {
    const vnode: any = { tag: 'div', props: {}, children: [] }
    expect(getSetHtml(vnode)).toBeNull()
  })

  it('returns null when a non-string prop value is present', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-html': 42 }, children: [] }
    expect(getSetHtml(vnode)).toBeNull()
  })

  it('returns empty string when the attribute is present but empty', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-html': '' }, children: [] }
    expect(getSetHtml(vnode)).toBe('')
  })
})

describe('getSetHtml — DOM element input', () => {
  it('reads the signal id from an Element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    expect(getSetHtml(el)).toBe('home.content')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getSetHtml(el)).toBeNull()
  })
})

describe('getSetHtml — value forms', () => {
  it('does not parse the value as JSON (returns the raw string)', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-html': '"home.content"' },
      children: [],
    }
    expect(getSetHtml(vnode)).toBe('"home.content"')
  })

  it('returns null on a vnode missing the props field entirely', () => {
    const vnode: any = { tag: 'div', children: [] }
    expect(getSetHtml(vnode)).toBeNull()
  })
})
