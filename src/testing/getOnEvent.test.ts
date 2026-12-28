// @vitest-environment jsdom
// src/testing/getOnEvent.test.ts

import { describe, it, expect } from 'vitest'
import { getOnEvent } from './getOnEvent.ts'

describe('getOnEvent — vnode input', () => {
  it('parses a valid payload from a vnode', () => {
    const vnode: any = {
      tag: 'button',
      props: { 'data-state-on-click': JSON.stringify({ id: 'a.b', beArgs: {} }) },
      children: [],
    }
    expect(getOnEvent(vnode, 'click')).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('parses payload with options and feEachItem', () => {
    const vnode: any = {
      tag: 'button',
      props: {
        'data-state-on-click': JSON.stringify({
          id: 'a.b',
          beArgs: { x: 1 },
          options: { capture: true },
          feEachItem: true,
        }),
      },
      children: [],
    }
    expect(getOnEvent(vnode, 'click')).toEqual({
      id: 'a.b',
      beArgs: { x: 1 },
      options: { capture: true },
      feEachItem: true,
    })
  })

  it('respects eventName in the attribute lookup', () => {
    const vnode: any = {
      tag: 'form',
      props: { 'data-state-on-submit': JSON.stringify({ id: 'a.b', beArgs: {} }) },
      children: [],
    }
    expect(getOnEvent(vnode, 'submit')).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('returns null when the event attribute is absent', () => {
    const vnode: any = { tag: 'div', props: {}, children: [] }
    expect(getOnEvent(vnode, 'click')).toBeNull()
  })

  it('returns null for a different event name than the one present', () => {
    const vnode: any = {
      tag: 'button',
      props: { 'data-state-on-click': JSON.stringify({ id: 'a.b', beArgs: {} }) },
      children: [],
    }
    expect(getOnEvent(vnode, 'submit')).toBeNull()
  })

  it('handles custom event names (hyphenated)', () => {
    const vnode: any = {
      tag: 'button',
      props: { 'data-state-on-custom-event': JSON.stringify({ id: 'x.y', beArgs: {} }) },
      children: [],
    }
    expect(getOnEvent(vnode, 'custom-event')).toEqual({ id: 'x.y', beArgs: {} })
  })
})

describe('getOnEvent — DOM element input', () => {
  it('parses a valid payload from an Element', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getOnEvent(el, 'click')).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('button')
    expect(getOnEvent(el, 'click')).toBeNull()
  })

  it('handles submit event on a form element', () => {
    const form = document.createElement('form')
    form.setAttribute('data-state-on-submit', JSON.stringify({ id: 'form.submit', beArgs: {} }))
    expect(getOnEvent(form, 'submit')).toEqual({ id: 'form.submit', beArgs: {} })
  })
})

describe('getOnEvent — invalid payloads', () => {
  it('returns null on invalid JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-click': 'not json' }, children: [] }
    expect(getOnEvent(vnode, 'click')).toBeNull()
  })

  it('returns null on non-object JSON (string)', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-click': '"string"' }, children: [] }
    expect(getOnEvent(vnode, 'click')).toBeNull()
  })

  it('returns null on null JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-click': 'null' }, children: [] }
    expect(getOnEvent(vnode, 'click')).toBeNull()
  })

  it('returns null on numeric JSON', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-click': '42' }, children: [] }
    expect(getOnEvent(vnode, 'click')).toBeNull()
  })

  it('returns null on empty string attribute', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-click': '' }, children: [] }
    expect(getOnEvent(vnode, 'click')).toBeNull()
  })

  it('returns null on boolean JSON (true)', () => {
    const vnode: any = { tag: 'div', props: { 'data-state-on-click': 'true' }, children: [] }
    expect(getOnEvent(vnode, 'click')).toBeNull()
  })
})
