/** @jsxImportSource hono/jsx */

// src/be/walkVnode.test.tsx

import { Fragment } from 'hono/jsx'
import { describe, it, expect, vi } from 'vitest'
import { walkTopLevelElements, isElement, isFragment } from './walkVnode.ts'

describe('walkTopLevelElements — element', () => {
  it('calls fn on a single element', () => {
    const fn = vi.fn()
    walkTopLevelElements(<div />, fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('does not recurse into child elements', () => {
    const fn = vi.fn()
    walkTopLevelElements(<div><span /></div>, fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('does not recurse into deeply nested elements', () => {
    const fn = vi.fn()
    walkTopLevelElements(<div><span><p /></span></div>, fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

describe('walkTopLevelElements — fragment', () => {
  it('calls fn on each element in a fragment', () => {
    const fn = vi.fn()
    walkTopLevelElements(<><div /><span /></>, fn)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('recurses through nested fragments', () => {
    const fn = vi.fn()
    walkTopLevelElements(<><div /><><span /><p /></></>, fn)
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('handles fragments with mixed element and text children', () => {
    const fn = vi.fn()
    walkTopLevelElements(<>{'text'}<div /></>, fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('handles fragment with non-array children (defensive)', () => {
    const fn = vi.fn()
    const fakeFragment = { tag: Fragment, children: undefined, props: {} }
    walkTopLevelElements(fakeFragment as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })
})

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

  it('skips null and undefined', () => {
    const fn = vi.fn()
    walkTopLevelElements(null as any, fn)
    walkTopLevelElements(undefined as any, fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('handles arrays at top level', () => {
    const fn = vi.fn()
    walkTopLevelElements([<div />, <span />] as any, fn)
    expect(fn).toHaveBeenCalledTimes(2)
  })
})

describe('isElement', () => {
  it('true for element vnodes', () => {
    expect(isElement(<div />)).toBe(true)
  })

  it('false for fragments', () => {
    expect(isElement(<><div /></>)).toBe(false)
  })

  it('false for text', () => {
    expect(isElement('hi' as any)).toBe(false)
  })

  it('false for null/undefined', () => {
    expect(isElement(null as any)).toBe(false)
    expect(isElement(undefined as any)).toBe(false)
  })

  it('false for arrays', () => {
    expect(isElement([<div />] as any)).toBe(false)
  })
})

describe('isFragment', () => {
  it('true for fragment vnodes', () => {
    expect(isFragment(<><div /></>)).toBe(true)
  })

  it('false for elements', () => {
    expect(isFragment(<div />)).toBe(false)
  })

  it('false for text', () => {
    expect(isFragment('hi' as any)).toBe(false)
  })

  it('false for null/undefined', () => {
    expect(isFragment(null as any)).toBe(false)
    expect(isFragment(undefined as any)).toBe(false)
  })

  it('false for arrays', () => {
    expect(isFragment([<div />] as any)).toBe(false)
  })
})
