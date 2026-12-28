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

describe('matchesSelector — function tags (Hono /dom intrinsics)', () => {
  it('matches a function tag by its name (form)', () => {
    const formFn = function form() { }
    const vnode = { tag: formFn, props: {}, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'form' })).toBe(true)
  })

  it('matches a function tag by its name (input)', () => {
    const inputFn = function input() { }
    const vnode = { tag: inputFn, props: { type: 'text' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'input' })).toBe(true)
  })

  it('matches a function tag by its name (button)', () => {
    const buttonFn = function button() { }
    const vnode = { tag: buttonFn, props: {}, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'button' })).toBe(true)
  })

  it('does not match a function tag with a different name', () => {
    const buttonFn = function button() { }
    const vnode = { tag: buttonFn, props: {}, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'form' })).toBe(false)
  })

  it('matches by tag + class for a function-tagged element', () => {
    const formFn = function form() { }
    const vnode = { tag: formFn, props: { class: 'calc-form' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'form', className: 'calc-form' })).toBe(true)
  })

  it('does not match a function tag when className mismatches', () => {
    const formFn = function form() { }
    const vnode = { tag: formFn, props: { class: 'other' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'form', className: 'calc-form' })).toBe(false)
  })

  it('handles a symbol tag gracefully (no crash)', () => {
    const vnode = { tag: Symbol('x'), props: {}, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'div' })).toBe(false)
  })

  it('handles an anonymous function tag (empty name) — no false match', () => {
    // `const anon = () => {}` would give `.name === 'anon'` via binding
    // inference — not actually anonymous. Explicitly clear the name so
    // `node.tag.name || undefined` on the source hits the `|| undefined`
    // branch.
    const anon = (() => { }) as Function
    Object.defineProperty(anon, 'name', { value: '' })
    const vnode = { tag: anon, props: {}, children: [] } as unknown as Vnode

    // tagName resolves to `undefined` → no match for any explicit tag,
    // including the empty string
    expect(matchesSelector(vnode, { tag: '' })).toBe(false)
    expect(matchesSelector(vnode, { tag: 'form' })).toBe(false)
  })
})

describe('matchesSelector — attribute value', () => {
  it('matches [type="submit"] against <button type="submit">', () => {
    const vnode = { tag: 'button', props: { type: 'submit' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { attr: 'type', attrValue: 'submit' })).toBe(true)
  })

  it('fails [type="submit"] against <button type="button">', () => {
    const vnode = { tag: 'button', props: { type: 'button' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { attr: 'type', attrValue: 'submit' })).toBe(false)
  })

  it('fails [type="submit"] against <button> with no type', () => {
    const vnode = { tag: 'button', props: {}, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { attr: 'type', attrValue: 'submit' })).toBe(false)
  })

  it('matches [disabled] (presence-only) against <button disabled="disabled">', () => {
    const vnode = { tag: 'button', props: { disabled: 'disabled' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { attr: 'disabled' })).toBe(true)
  })

  it('matches [disabled] (presence-only) against <button disabled>', () => {
    // Attributes without a value are present as empty strings in JSX
    const vnode = { tag: 'button', props: { disabled: '' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { attr: 'disabled' })).toBe(true)
  })

  it('matches [data-x="a=b"] against exact-value prop', () => {
    const vnode = { tag: 'div', props: { 'data-x': 'a=b' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { attr: 'data-x', attrValue: 'a=b' })).toBe(true)
  })

  it('matches combined tag + attr + attrValue', () => {
    const vnode = { tag: 'button', props: { type: 'submit' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'button', attr: 'type', attrValue: 'submit' })).toBe(true)
  })

  it('fails combined tag + attr + attrValue when the tag mismatches', () => {
    const vnode = { tag: 'a', props: { type: 'submit' }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { tag: 'button', attr: 'type', attrValue: 'submit' })).toBe(false)
  })

  it('handles non-string prop values (number, boolean)', () => {
    // A numeric prop value won't match a string attrValue
    const vnode = { tag: 'input', props: { tabindex: 0 }, children: [] } as unknown as Vnode
    expect(matchesSelector(vnode, { attr: 'tabindex', attrValue: '0' })).toBe(false)
  })
})
