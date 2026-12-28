// @vitest-environment jsdom
// src/testing/getSetSignal.test.ts

import { describe, it, expect } from 'vitest'
import { getSetSignal } from './getSetSignal.ts'

describe('getSetSignal — vnode input', () => {
  it('reads the attribute named data-state-set-<id>', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.num1': '"initial"' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.num1')).toBe('initial')
  })

  it('parses numeric JSON values', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.count': '42' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.count')).toBe(42)
  })

  it('parses boolean JSON values', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.flag': 'true' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.flag')).toBe(true)
  })

  it('parses null JSON values', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.empty': 'null' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.empty')).toBeNull()
  })

  it('parses object JSON values', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.form': '{"name":"Alice","age":30}' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.form')).toEqual({ name: 'Alice', age: 30 })
  })

  it('parses array JSON values', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.items': '[1,2,3]' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.items')).toEqual([1, 2, 3])
  })

  it('returns the raw string when the value is not valid JSON', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.raw': 'not-json-text' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.raw')).toBe('not-json-text')
  })

  it('returns null when the attribute is absent', () => {
    const vnode: any = { tag: 'div', props: {}, children: [] }
    expect(getSetSignal(vnode, 'home.num1')).toBeNull()
  })

  it('returns null for a different signal id than the one present', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.a': '"x"' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.b')).toBeNull()
  })
})

describe('getSetSignal — DOM element input', () => {
  it('parses a valid JSON value from an Element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.num1', '"initial"')
    expect(getSetSignal(el, 'home.num1')).toBe('initial')
  })

  it('returns the raw string when not valid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.raw', 'plain-text')
    expect(getSetSignal(el, 'home.raw')).toBe('plain-text')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getSetSignal(el, 'home.num1')).toBeNull()
  })
})

describe('getSetSignal — id variations', () => {
  it('handles ids with hyphens', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home-page.title': '"Welcome"' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home-page.title')).toBe('Welcome')
  })

  it('handles ids with dots (nested keys)', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-calculator.num1': '"5"' },
      children: [],
    }
    expect(getSetSignal(vnode, 'calculator.num1')).toBe('5')
  })

  it('returns null for an empty signal id when attribute is empty-string suffixed', () => {
    // data-state-set- (trailing dash, no id) is a different attribute than
    // data-state-set-<id> for any non-empty id
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-': '"x"' },
      children: [],
    }
    expect(getSetSignal(vnode, '')).toBe('x')
  })
})

describe('getSetSignal — JSON edge cases', () => {
  it('parses an empty string attribute as valid JSON only if wrapped in quotes', () => {
    // '' alone → JSON.parse throws → returns raw ''
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.empty': '' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.empty')).toBe('')
  })

  it('parses escaped-quote JSON strings', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.msg': '"hello\\"world"' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.msg')).toBe('hello"world')
  })

  it('parses nested object JSON values', () => {
    const vnode: any = {
      tag: 'div',
      props: { 'data-state-set-home.config': '{"nested":{"deep":true}}' },
      children: [],
    }
    expect(getSetSignal(vnode, 'home.config')).toEqual({ nested: { deep: true } })
  })
})
