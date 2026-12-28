// @vitest-environment jsdom
// src/testing/getStateAttrs.test.ts

import { describe, it, expect } from 'vitest'
import { getStateAttrs } from './getStateAttrs.ts'

describe('getStateAttrs — vnode input', () => {
  it('returns all data-state-* and data-each-* props, non-state stripped', () => {
    const vnode: any = {
      tag: 'button',
      props: {
        class: 'calc-btn',
        id: 'submit',
        'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
        'data-state-text': 'home.label',
      },
      children: [],
    }
    expect(getStateAttrs(vnode)).toEqual({
      'data-state-on-click': { id: 'home.save', beArgs: {} },
      'data-state-text': 'home.label',
    })
  })

  it('parses JSON payloads (event, change, mount, attribute)', () => {
    const vnode: any = {
      tag: 'div',
      props: {
        'data-state-on-click': JSON.stringify({ id: 'a.b', beArgs: { x: 1 } }),
        'data-state-on-change': JSON.stringify({ id: 'c.d' }),
        'data-state-on-mount': JSON.stringify({ id: 'e.f', beArgs: {} }),
        'data-state-attribute': JSON.stringify({ condition: 'g.h', name: 'class', value: 'y' }),
      },
      children: [],
    }
    const attrs = getStateAttrs(vnode)
    expect(attrs['data-state-on-click']).toEqual({ id: 'a.b', beArgs: { x: 1 } })
    expect(attrs['data-state-on-change']).toEqual({ id: 'c.d' })
    expect(attrs['data-state-on-mount']).toEqual({ id: 'e.f', beArgs: {} })
    expect(attrs['data-state-attribute']).toEqual({ condition: 'g.h', name: 'class', value: 'y' })
  })

  it('keeps non-JSON strings as raw values (text, model, html, each keys)', () => {
    const vnode: any = {
      tag: 'span',
      props: {
        'data-state-text': 'home.sum',
        'data-state-model': 'home.num1',
        'data-state-html': 'home.content',
        'data-state-each': 'home.rows',
        'data-state-key': 'id',
      },
      children: [],
    }
    const attrs = getStateAttrs(vnode)
    expect(attrs['data-state-text']).toBe('home.sum')
    expect(attrs['data-state-model']).toBe('home.num1')
    expect(attrs['data-state-html']).toBe('home.content')
    expect(attrs['data-state-each']).toBe('home.rows')
    expect(attrs['data-state-key']).toBe('id')
  })

  it('handles data-each-item and data-each-template prefixes', () => {
    const vnode: any = {
      tag: 'div',
      props: {
        'data-each-item': 'a',
        'data-each-template': '',
      },
      children: [],
    }
    const attrs = getStateAttrs(vnode)
    expect(attrs['data-each-item']).toBe('a')
    expect(attrs['data-each-template']).toBe('')
  })

  it('returns an empty object when no state attrs are present', () => {
    const vnode: any = { tag: 'div', props: { class: 'x', id: 'y' }, children: [] }
    expect(getStateAttrs(vnode)).toEqual({})
  })

  it('returns an empty object when props is missing', () => {
    const vnode: any = { tag: 'div', children: [] }
    expect(getStateAttrs(vnode)).toEqual({})
  })
})

describe('getStateAttrs — DOM element input', () => {
  it('returns all data-state-* attributes as parsed object', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.save', beArgs: {} }))
    el.setAttribute('data-state-text', 'home.label')
    el.setAttribute('class', 'calc-btn')

    expect(getStateAttrs(el)).toEqual({
      'data-state-on-click': { id: 'home.save', beArgs: {} },
      'data-state-text': 'home.label',
    })
  })

  it('excludes data-state-wired markers', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-wired', '')
    el.setAttribute('data-state-on-change-wired', '')

    expect(getStateAttrs(el)).toEqual({
      'data-state-text': 'home.sum',
    })
  })

  it('excludes data-state-on-change-wired even without other attrs', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change-wired', '')
    expect(getStateAttrs(el)).toEqual({})
  })

  it('returns empty object for an element with no state attrs', () => {
    const el = document.createElement('div')
    el.setAttribute('class', 'x')
    expect(getStateAttrs(el)).toEqual({})
  })
})

describe('getStateAttrs — value parsing', () => {
  it('parses valid JSON payloads (event, change, mount, attribute)', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-on-click': JSON.stringify({ id: 'a.b', beArgs: {} }) },
      children: [],
    }
    expect(getStateAttrs(vnode)['data-state-on-click']).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('returns the raw string when JSON parsing fails', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-text': 'home.sum' },  // not valid JSON
      children: [],
    }
    expect(getStateAttrs(vnode)['data-state-text']).toBe('home.sum')
  })

  it('handles data-state-on-click with invalid JSON as raw string', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-on-click': 'not-json' },
      children: [],
    }
    // Invalid JSON → falls back to raw string (unusual for real payloads,
    // but the parser is defensive)
    expect(getStateAttrs(vnode)['data-state-on-click']).toBe('not-json')
  })

  it('skips attrs whose value is not a string (non-serializable prop)', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-text': 42 },  // number → readAttr returns null → skipped
      children: [],
    }
    expect(getStateAttrs(vnode)).toEqual({})
  })
})
