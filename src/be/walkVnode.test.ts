// src/be/walkVnode.test.ts

import { Fragment } from 'hono/jsx'
import { describe, it, expect, vi } from 'vitest'
import { walkTopLevelElements, isElement, isFragment } from './walkVnode.ts'

// Synthetic vnode factories — Hono's JSX runtime produces plain objects of
// this shape at runtime. No JSX pragma needed for pure-logic tests, and the
// walker only inspects `tag` and `children`.
function el(tag: string, children: any = []): any {
  return { tag, props: {}, children }
}
function frag(children: any): any {
  return { tag: Fragment, props: {}, children }
}

// ─── walkTopLevelElements — element ──────────────────────────────────

describe('walkTopLevelElements — element', () => {
  it('calls fn on a single element', () => {
    const fn = vi.fn()
    const div = el('div')
    walkTopLevelElements(div, fn)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith(div)
  })

  it('does not recurse into child elements', () => {
    const fn = vi.fn()
    walkTopLevelElements(el('div', [el('span')]), fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('does not recurse into deeply nested elements', () => {
    const fn = vi.fn()
    walkTopLevelElements(el('div', [el('span', [el('p')])]), fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('does not recurse into children of an element inside a fragment', () => {
    // Fragment transparency only applies at the fragment layer — an element
    // returned by render gets its `data-each-item` attached but its own
    // children are never walked.
    const fn = vi.fn()
    walkTopLevelElements(frag([el('div', [el('span')])]), fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

// ─── walkTopLevelElements — fragment ─────────────────────────────────

describe('walkTopLevelElements — fragment', () => {
  it('calls fn on each element in a fragment', () => {
    const fn = vi.fn()
    walkTopLevelElements(frag([el('div'), el('span')]), fn)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('recurses through nested fragments', () => {
    const fn = vi.fn()
    walkTopLevelElements(frag([el('div'), frag([el('span'), el('p')])]), fn)
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('handles fragments with mixed element and text children', () => {
    const fn = vi.fn()
    walkTopLevelElements(frag(['text', el('div')]), fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('handles fragment with non-array children (defensive)', () => {
    // Malformed fragment — `children` is a string, not an array.
    // `Array.isArray(children)` is false → no recursion, no visits.
    const fn = vi.fn()
    const fakeFragment = { tag: Fragment, children: 'text', props: {} }
    walkTopLevelElements(fakeFragment as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('handles fragment with undefined children', () => {
    const fn = vi.fn()
    const fakeFragment = { tag: Fragment, props: {} }  // no children field
    walkTopLevelElements(fakeFragment as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('handles an empty fragment (children is [])', () => {
    const fn = vi.fn()
    walkTopLevelElements(frag([]), fn)
    expect(fn).not.toHaveBeenCalled()
  })
})

// ─── walkTopLevelElements — non-vnode inputs ─────────────────────────

describe('walkTopLevelElements — non-vnode inputs', () => {
  it('skips text', () => {
    const fn = vi.fn()
    walkTopLevelElements('hello' as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('skips numbers', () => {
    const fn = vi.fn()
    walkTopLevelElements(42 as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('skips booleans (true and false)', () => {
    const fn = vi.fn()
    walkTopLevelElements(true as any, fn)
    walkTopLevelElements(false as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('skips null and undefined', () => {
    const fn = vi.fn()
    walkTopLevelElements(null as any, fn)
    walkTopLevelElements(undefined as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('skips function-tagged vnodes (unresolved components)', () => {
    // A function tag is neither Fragment nor a string-tagged element —
    // dropped entirely (component references are not valid `each` render
    // return values — each throws earlier in that case).
    const fn = vi.fn()
    const fnComp = () => null
    walkTopLevelElements({ tag: fnComp, props: {}, children: [] } as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })
})

// ─── walkTopLevelElements — array handling ───────────────────────────

describe('walkTopLevelElements — arrays', () => {
  it('handles arrays at top level', () => {
    const fn = vi.fn()
    walkTopLevelElements([el('div'), el('span')], fn)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('handles nested arrays', () => {
    const fn = vi.fn()
    walkTopLevelElements([el('div'), [el('span'), el('p')]], fn)
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('handles empty array', () => {
    const fn = vi.fn()
    walkTopLevelElements([] as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('handles array with mixed types (elements and text)', () => {
    const fn = vi.fn()
    walkTopLevelElements([el('div'), 'text', 42, null, el('span')], fn)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('handles array containing fragments', () => {
    const fn = vi.fn()
    walkTopLevelElements([frag([el('div'), el('span')]), el('button')], fn)
    expect(fn).toHaveBeenCalledTimes(3)
  })
})

// ─── isElement ───────────────────────────────────────────────────────

describe('isElement', () => {
  it('true for element vnodes', () => {
    expect(isElement(el('div'))).toBe(true)
  })

  it('true for any string-tagged element', () => {
    expect(isElement(el('button'))).toBe(true)
    expect(isElement(el('h1'))).toBe(true)
    expect(isElement(el('custom-element'))).toBe(true)
  })

  it('false for fragments', () => {
    expect(isElement(frag([el('div')]))).toBe(false)
  })

  it('false for function tags (component references)', () => {
    const fn = () => null
    expect(isElement({ tag: fn, props: {}, children: [] } as any)).toBe(false)
  })

  it('false for text', () => {
    expect(isElement('hi' as any)).toBe(false)
  })

  it('false for numbers', () => {
    expect(isElement(42 as any)).toBe(false)
  })

  it('false for booleans', () => {
    expect(isElement(true as any)).toBe(false)
    expect(isElement(false as any)).toBe(false)
  })

  it('false for null/undefined', () => {
    expect(isElement(null as any)).toBe(false)
    expect(isElement(undefined as any)).toBe(false)
  })

  it('false for arrays', () => {
    expect(isElement([el('div')] as any)).toBe(false)
  })

  it('false for an object with no tag', () => {
    expect(isElement({ props: {}, children: [] } as any)).toBe(false)
  })
})

// ─── isFragment ──────────────────────────────────────────────────────

describe('isFragment', () => {
  it('true for fragment vnodes', () => {
    expect(isFragment(frag([el('div')]))).toBe(true)
  })

  it('true for an empty fragment', () => {
    expect(isFragment(frag([]))).toBe(true)
  })

  it('true for a fragment with no children field', () => {
    expect(isFragment({ tag: Fragment, props: {} } as any)).toBe(true)
  })

  it('false for elements', () => {
    expect(isFragment(el('div'))).toBe(false)
  })

  it('false for text', () => {
    expect(isFragment('hi' as any)).toBe(false)
  })

  it('false for numbers', () => {
    expect(isFragment(42 as any)).toBe(false)
  })

  it('false for booleans', () => {
    expect(isFragment(true as any)).toBe(false)
    expect(isFragment(false as any)).toBe(false)
  })

  it('false for null/undefined', () => {
    expect(isFragment(null as any)).toBe(false)
    expect(isFragment(undefined as any)).toBe(false)
  })

  it('false for arrays', () => {
    expect(isFragment([el('div')] as any)).toBe(false)
  })

  it('false for a function tag that is not Fragment', () => {
    const fn = () => null
    expect(isFragment({ tag: fn, props: {}, children: [] } as any)).toBe(false)
  })
})
