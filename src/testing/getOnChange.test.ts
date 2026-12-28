// @vitest-environment jsdom
// src/testing/getOnChange.test.ts

import { describe, it, expect } from 'vitest'
import { getOnChange } from './getOnChange.ts'

describe('getOnChange — vnode input', () => {
  it('parses a valid payload from a vnode', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-on-change': JSON.stringify({ id: 'a.b' }) },
      children: [],
    }
    expect(getOnChange(vnode)).toEqual({ id: 'a.b' })
  })

  it('parses payload with beArgs and feEachItem', () => {
    const vnode: any = {
      tag: 'div',
      props: {
        'data-state-on-change': JSON.stringify({
          id: 'a.b',
          beArgs: { prefix: 'Total:' },
          feEachItem: true,
        }),
      },
      children: [],
    }
    expect(getOnChange(vnode)).toEqual({
      id: 'a.b',
      beArgs: { prefix: 'Total:' },
      feEachItem: true,
    })
  })

  it('returns null when the attribute is absent', () => {
    const vnode: any = { tag: 'div', props: {}, children: [] }
    expect(getOnChange(vnode)).toBeNull()
  })

  it('returns null when only other state attributes are present', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-text': 'x.y' },
      children: [],
    }
    expect(getOnChange(vnode)).toBeNull()
  })
})

describe('getOnChange — DOM element input', () => {
  it('parses a valid payload from an Element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'a.b' }))
    expect(getOnChange(el)).toEqual({ id: 'a.b' })
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getOnChange(el)).toBeNull()
  })
})

describe('getOnChange — invalid payloads', () => {
  it('returns null on invalid JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-change': 'not json' }, children: [] }
    expect(getOnChange(vnode)).toBeNull()
  })

  it('returns null on non-object JSON (string)', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-change': '"string"' }, children: [] }
    expect(getOnChange(vnode)).toBeNull()
  })

  it('returns null on null JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-change': 'null' }, children: [] }
    expect(getOnChange(vnode)).toBeNull()
  })

  it('returns null on empty string attribute', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-change': '' }, children: [] }
    expect(getOnChange(vnode)).toBeNull()
  })
})
