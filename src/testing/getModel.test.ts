// @vitest-environment jsdom
// src/testing/getModel.test.ts

import { describe, it, expect } from 'vitest'
import { getModel } from './getModel.ts'

describe('getModel — vnode input', () => {
  it('reads the signal id from a vnode', () => {
    const vnode: any = {
      tag: 'input',
      props: { 'data-state-model': 'home.num1' },
      children: [],
    }
    expect(getModel(vnode)).toBe('home.num1')
  })

  it('reads a per-row signal id (__each-item__ prefix)', () => {
    const vnode: any = {
      tag: 'input',
      props: { 'data-state-model': '__each-item__:a:name' },
      children: [],
    }
    expect(getModel(vnode)).toBe('__each-item__:a:name')
  })

  it('returns null when the attribute is absent', () => {
    const vnode: any = { tag: 'input', props: {}, children: [] }
    expect(getModel(vnode)).toBeNull()
  })

  it('returns null when a non-string prop value is present', () => {
    const vnode: any = { tag: 'input', props: { 'data-state-model': 123 }, children: [] }
    expect(getModel(vnode)).toBeNull()
  })

  it('returns empty string when the attribute is present but empty', () => {
    const vnode: any = { tag: 'input', props: { 'data-state-model': '' }, children: [] }
    expect(getModel(vnode)).toBe('')
  })
})

describe('getModel — DOM element input', () => {
  it('reads the signal id from an Element', () => {
    const el = document.createElement('input')
    el.setAttribute('data-state-model', 'home.num1')
    expect(getModel(el)).toBe('home.num1')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('input')
    expect(getModel(el)).toBeNull()
  })

  it('works on a textarea element', () => {
    const ta = document.createElement('textarea')
    ta.setAttribute('data-state-model', 'home.bio')
    expect(getModel(ta)).toBe('home.bio')
  })
})

describe('getModel — value forms', () => {
  it('does not parse the value as JSON (returns the raw string)', () => {
    const vnode: any = {
      tag: 'input',
      props: { 'data-state-model': '"home.num1"' },
      children: [],
    }
    expect(getModel(vnode)).toBe('"home.num1"')
  })

  it('returns null on a vnode missing the props field entirely', () => {
    const vnode: any = { tag: 'input', children: [] }
    expect(getModel(vnode)).toBeNull()
  })
})
