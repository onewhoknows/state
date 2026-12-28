// @vitest-environment jsdom
// src/testing/getSetAttribute.test.ts

import { describe, it, expect } from 'vitest'
import { getSetAttribute } from './getSetAttribute.ts'

describe('getSetAttribute — vnode input', () => {
  it('parses a static-value payload', () => {
    const vnode: any = {
      tag: 'p',
      props: {
        'data-state-attribute': JSON.stringify({
          condition: 'home.hasCalc',
          name: 'hidden',
          value: '',
        }),
      },
      children: [],
    }
    expect(getSetAttribute(vnode)).toEqual({
      condition: 'home.hasCalc',
      name: 'hidden',
      value: '',
    })
  })

  it('parses a dynamic valueSignal payload', () => {
    const vnode: any = {
      tag: 'div',
      props: {
        'data-state-attribute': JSON.stringify({
          condition: 'home.isActive',
          name: 'title',
          valueSignal: 'home.title',
        }),
      },
      children: [],
    }
    expect(getSetAttribute(vnode)).toEqual({
      condition: 'home.isActive',
      name: 'title',
      valueSignal: 'home.title',
    })
  })

  it('parses a per-row condition payload', () => {
    const vnode: any = {
      tag: 'div',
      props: {
        'data-state-attribute': JSON.stringify({
          condition: '__each-item__:a:isPositive',
          name: 'class',
          value: 'positive',
        }),
      },
      children: [],
    }
    expect(getSetAttribute(vnode)).toEqual({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    })
  })

  it('returns null when the attribute is absent', () => {
    const vnode: any = { tag: 'div', props: {}, children: [] }
    expect(getSetAttribute(vnode)).toBeNull()
  })
})

describe('getSetAttribute — DOM element input', () => {
  it('parses a valid payload from an Element', () => {
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.x', name: 'class', value: 'y' }),
    )
    expect(getSetAttribute(el)).toEqual({ condition: 'home.x', name: 'class', value: 'y' })
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getSetAttribute(el)).toBeNull()
  })
})

describe('getSetAttribute — invalid payloads', () => {
  it('returns null on invalid JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-attribute': 'not json' }, children: [] }
    expect(getSetAttribute(vnode)).toBeNull()
  })

  it('returns null on non-object JSON (string)', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-attribute': '"string"' }, children: [] }
    expect(getSetAttribute(vnode)).toBeNull()
  })

  it('returns null on null JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-attribute': 'null' }, children: [] }
    expect(getSetAttribute(vnode)).toBeNull()
  })

  it('returns null on empty string attribute', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-attribute': '' }, children: [] }
    expect(getSetAttribute(vnode)).toBeNull()
  })

  it('returns null on numeric JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-attribute': '42' }, children: [] }
    expect(getSetAttribute(vnode)).toBeNull()
  })
})
