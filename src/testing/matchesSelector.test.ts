// src/testing/matchesSelector.test.ts

import { describe, it, expect } from 'vitest'
import { matchesSelector } from './matchesSelector.ts'
import type { ParsedSelector, Vnode } from '../types.ts'

function vnode(tag: string, props: Record<string, unknown> = {}): Vnode {
  return { tag, props, children: [] } as Vnode
}

describe('matchesSelector — tag', () => {
  it('matches when the tag is equal', () => {
    expect(matchesSelector(vnode('form'), { tag: 'form' })).toBe(true)
  })

  it('does not match when the tag differs', () => {
    expect(matchesSelector(vnode('div'), { tag: 'form' })).toBe(false)
  })

  it('matches any tag when the selector has no tag', () => {
    expect(matchesSelector(vnode('div'), {})).toBe(true)
    expect(matchesSelector(vnode('span'), {})).toBe(true)
  })
})

describe('matchesSelector — class', () => {
  it('matches a single class', () => {
    expect(matchesSelector(vnode('div', { class: 'calc-form' }), { className: 'calc-form' })).toBe(true)
  })

  it('matches a class within a list of classes (word boundary)', () => {
    expect(
      matchesSelector(vnode('div', { class: 'btn calc-form large' }), { className: 'calc-form' }),
    ).toBe(true)
  })

  it('does not match a partial class substring', () => {
    expect(matchesSelector(vnode('div', { class: 'calc-form-hero' }), { className: 'calc-form' })).toBe(false)
  })

  it('does not match when the class attribute is absent', () => {
    expect(matchesSelector(vnode('div'), { className: 'calc-form' })).toBe(false)
  })

  it('handles empty class attribute', () => {
    expect(matchesSelector(vnode('div', { class: '' }), { className: 'calc-form' })).toBe(false)
  })

  it('handles multiple spaces in the class attribute', () => {
    expect(
      matchesSelector(vnode('div', { class: '  btn   calc-form  ' }), { className: 'calc-form' }),
    ).toBe(true)
  })
})

describe('matchesSelector — id', () => {
  it('matches when the id is equal', () => {
    expect(matchesSelector(vnode('div', { id: 'main' }), { id: 'main' })).toBe(true)
  })

  it('does not match when the id differs', () => {
    expect(matchesSelector(vnode('div', { id: 'other' }), { id: 'main' })).toBe(false)
  })

  it('does not match when the id is absent', () => {
    expect(matchesSelector(vnode('div'), { id: 'main' })).toBe(false)
  })
})

describe('matchesSelector — attribute presence', () => {
  it('matches when the attribute exists', () => {
    expect(
      matchesSelector(vnode('button', { 'data-state-on-click': '{}' }), { attr: 'data-state-on-click' }),
    ).toBe(true)
  })

  it('does not match when the attribute is absent', () => {
    expect(matchesSelector(vnode('button'), { attr: 'data-state-on-click' })).toBe(false)
  })

  it('matches attribute presence regardless of value', () => {
    expect(matchesSelector(vnode('div', { 'data-each-item': '' }), { attr: 'data-each-item' })).toBe(true)
    expect(matchesSelector(vnode('div', { 'data-each-item': '42' }), { attr: 'data-each-item' })).toBe(true)
  })
})

describe('matchesSelector — combinations', () => {
  const form: ParsedSelector = { tag: 'form', className: 'calc-form', id: 'main' }

  it('matches when all specified dimensions match', () => {
    expect(
      matchesSelector(vnode('form', { class: 'calc-form', id: 'main' }), form),
    ).toBe(true)
  })

  it('fails when only the tag matches', () => {
    expect(
      matchesSelector(vnode('form', { class: 'wrong', id: 'main' }), form),
    ).toBe(false)
  })

  it('fails when only the id matches', () => {
    expect(
      matchesSelector(vnode('div', { class: 'calc-form', id: 'main' }), form),
    ).toBe(false)
  })

  it('fails when the class is present but the id is absent', () => {
    expect(
      matchesSelector(vnode('form', { class: 'calc-form' }), form),
    ).toBe(false)
  })
})

describe('matchesSelector — empty selector', () => {
  it('matches any element', () => {
    expect(matchesSelector(vnode('div'), {})).toBe(true)
    expect(matchesSelector(vnode('form', { class: 'x', id: 'y' }), {})).toBe(true)
  })
})

describe('matchesSelector — non-element vnodes', () => {
  it('does not match a function tag against a specific tag selector', () => {
    const fnVnode = { tag: () => { }, props: {}, children: [] } as unknown as Vnode
    expect(matchesSelector(fnVnode, { tag: 'div' })).toBe(false)
  })

  it('does not match a symbol tag against a specific tag selector', () => {
    const symVnode = { tag: Symbol('fragment'), props: {}, children: [] } as unknown as Vnode
    expect(matchesSelector(symVnode, { tag: 'div' })).toBe(false)
  })

  it('handles a Vnode with missing props gracefully', () => {
    const noProps = { tag: 'div', children: [] } as unknown as Vnode
    expect(matchesSelector(noProps, { className: 'x' })).toBe(false)
  })
})
