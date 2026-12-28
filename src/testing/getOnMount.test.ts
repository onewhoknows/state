// @vitest-environment jsdom
// src/testing/getOnMount.test.ts

import { describe, it, expect } from 'vitest'
import { getOnMount } from './getOnMount.ts'

describe('getOnMount — vnode input', () => {
  it('parses a valid payload from a vnode', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-on-mount': JSON.stringify({ id: 'a.b', beArgs: {} }) },
      children: [],
    }
    expect(getOnMount(vnode)).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('parses payload with beArgs and feEachItem', () => {
    const vnode: any = {
      tag: 'div',
      props: {
        'data-state-on-mount': JSON.stringify({
          id: 'a.b',
          beArgs: { greeting: 'hello' },
          feEachItem: true,
        }),
      },
      children: [],
    }
    expect(getOnMount(vnode)).toEqual({
      id: 'a.b',
      beArgs: { greeting: 'hello' },
      feEachItem: true,
    })
  })

  it('returns null when the attribute is absent', () => {
    const vnode: any = { tag: 'div', props: {}, children: [] }
    expect(getOnMount(vnode)).toBeNull()
  })

  it('returns null when only other state attributes are present', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-on-change': '{"id":"x"}' },
      children: [],
    }
    expect(getOnMount(vnode)).toBeNull()
  })
})

describe('getOnMount — DOM element input', () => {
  it('parses a valid payload from an Element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getOnMount(el)).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getOnMount(el)).toBeNull()
  })
})

describe('getOnMount — invalid payloads', () => {
  it('returns null on invalid JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-mount': 'not json' }, children: [] }
    expect(getOnMount(vnode)).toBeNull()
  })

  it('returns null on non-object JSON (string)', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-mount': '"string"' }, children: [] }
    expect(getOnMount(vnode)).toBeNull()
  })

  it('returns null on null JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-mount': 'null' }, children: [] }
    expect(getOnMount(vnode)).toBeNull()
  })

  it('returns null on empty string attribute', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-mount': '' }, children: [] }
    expect(getOnMount(vnode)).toBeNull()
  })
})
