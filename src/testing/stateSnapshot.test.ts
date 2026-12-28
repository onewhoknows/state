// @vitest-environment jsdom
// src/testing/stateSnapshot.test.ts

import { describe, it, expect } from 'vitest'
import { Fragment } from 'hono/jsx'
import { stateSnapshot } from './stateSnapshot.ts'

function vnode(
  tag: string,
  props: Record<string, unknown> = {},
  children: any = [],
): any {
  return { tag, props, children }
}

describe('stateSnapshot — null and empty input', () => {
  it('returns null for null', () => {
    expect(stateSnapshot(null as any)).toBeNull()
  })

  it('returns null for undefined', () => {
    expect(stateSnapshot(undefined as any)).toBeNull()
  })

  it('returns null for a string', () => {
    expect(stateSnapshot('hello' as any)).toBeNull()
  })

  it('returns null for a number', () => {
    expect(stateSnapshot(42 as any)).toBeNull()
  })

  it('returns null for a boolean', () => {
    expect(stateSnapshot(true as any)).toBeNull()
  })

  it('returns null for an empty array', () => {
    expect(stateSnapshot([] as any)).toBeNull()
  })
})

describe('stateSnapshot — element with no state attrs', () => {
  it('returns a minimal node with empty props and empty children', () => {
    const snap = stateSnapshot(vnode('div', { class: 'x', id: 'y' }) as any)
    expect(snap).toEqual({
      tag: 'div',
      props: {},
      children: [],
    })
  })

  it('drops non-state props (class, id, style, aria-*, type)', () => {
    const snap = stateSnapshot(vnode('button', {
      class: 'calc-btn',
      id: 'submit',
      type: 'submit',
      'aria-label': 'Save',
      style: 'color: red',
    }) as any) as any
    expect(snap.props).toEqual({})
  })
})

describe('stateSnapshot — element with state attrs', () => {
  it('preserves data-state-* props as strings', () => {
    const snap = stateSnapshot(vnode('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
      'data-state-text': 'home.label',
    }) as any) as any
    expect(snap.props['data-state-on-click']).toBe(JSON.stringify({ id: 'home.save', beArgs: {} }))
    expect(snap.props['data-state-text']).toBe('home.label')
  })

  it('preserves data-each-* props', () => {
    const snap = stateSnapshot(vnode('div', {
      'data-each-item': 'a',
      'data-each-template': '',
    }) as any) as any
    expect(snap.props['data-each-item']).toBe('a')
    expect(snap.props['data-each-template']).toBe('')
  })

  it('preserves data-state-each and data-state-key', () => {
    const snap = stateSnapshot(vnode('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    }) as any) as any
    expect(snap.props['data-state-each']).toBe('calculator.calculations')
    expect(snap.props['data-state-key']).toBe('id')
  })

  it('drops non-string prop values', () => {
    const snap = stateSnapshot(vnode('div', {
      'data-state-text': 42,
    }) as any) as any
    expect(snap.props['data-state-text']).toBeUndefined()
  })
})

describe('stateSnapshot — children', () => {
  it('drops text children', () => {
    const snap = stateSnapshot(vnode('div', {}, ['hello', 'world']) as any) as any
    expect(snap.children).toEqual([])
  })

  it('drops number/boolean/null children', () => {
    const snap = stateSnapshot(vnode('div', {}, [42, true, null, undefined]) as any) as any
    expect(snap.children).toEqual([])
  })

  it('descends into element children', () => {
    const snap = stateSnapshot(vnode('div', {}, [
      vnode('span', { 'data-state-text': 'home.sum' }),
    ]) as any) as any
    expect(snap.children).toHaveLength(1)
    expect(snap.children[0]).toEqual({
      tag: 'span',
      props: { 'data-state-text': 'home.sum' },
      children: [],
    })
  })

  it('descends into deeply nested children', () => {
    const snap = stateSnapshot(vnode('form', {}, [
      vnode('div', { class: 'row' }, [
        vnode('input', { 'data-state-model': 'home.num1' }),
      ]),
    ]) as any) as any
    expect(snap.tag).toBe('form')
    expect(snap.children[0].tag).toBe('div')
    expect(snap.children[0].props).toEqual({})
    expect(snap.children[0].children[0].tag).toBe('input')
    expect(snap.children[0].children[0].props).toEqual({ 'data-state-model': 'home.num1' })
  })
})

describe('stateSnapshot — fragments', () => {
  it('unwraps a fragment into its children', () => {
    const frag = {
      tag: Fragment,
      props: {},
      children: [
        vnode('button', { 'data-state-on-click': '{"id":"x"}' }),
        vnode('span', { 'data-state-text': 'y' }),
      ],
    }
    const snap = stateSnapshot(frag as any) as any
    expect(Array.isArray(snap)).toBe(true)
    expect(snap).toHaveLength(2)
    expect(snap[0].tag).toBe('button')
    expect(snap[1].tag).toBe('span')
  })

  it('unwraps nested fragments', () => {
    const inner = { tag: Fragment, props: {}, children: [vnode('span', {})] }
    const outer = { tag: Fragment, props: {}, children: [vnode('div', {}), inner] }
    const snap = stateSnapshot(outer as any) as any
    expect(Array.isArray(snap)).toBe(true)
    expect(snap).toHaveLength(2)
    expect(snap[1].tag).toBe('span')
  })

  it('fragment inside an element becomes flattened children', () => {
    const frag = { tag: Fragment, props: {}, children: [vnode('span', {}), vnode('em', {})] }
    const outer = vnode('div', {}, [frag])
    const snap = stateSnapshot(outer as any) as any
    expect(snap.children).toHaveLength(2)
    expect(snap.children[0].tag).toBe('span')
    expect(snap.children[1].tag).toBe('em')
  })
})

describe('stateSnapshot — arrays at root', () => {
  it('returns an array of snapshots for an array root', () => {
    const snap = stateSnapshot([
      vnode('div', {}),
      vnode('span', {}),
    ] as any)
    expect(Array.isArray(snap)).toBe(true)
    expect((snap as any[]).length).toBe(2)
  })

  it('returns null when all array items are non-elements', () => {
    expect(stateSnapshot(['text', 42, null] as any)).toBeNull()
  })

  it('flattens nested arrays', () => {
    const snap = stateSnapshot([
      vnode('a', {}),
      [vnode('b', {}), vnode('c', {})],
      vnode('d', {}),
    ] as any) as any
    expect(snap.map((n: any) => n.tag)).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('stateSnapshot — non-element tags', () => {
  it('skips vnodes whose tag is an anonymous function (empty name)', () => {
    // Break function-name inference so `.name === ''` — otherwise
    // `{ tag: () => {} }` would infer the name from the property ('tag',
    // lowercase) and be treated as a /dom intrinsic.
    const anon = () => { }
    Object.defineProperty(anon, 'name', { value: '' })
    const fnVnode = { tag: anon, props: {}, children: [] }
    expect(stateSnapshot(fnVnode as any)).toBeNull()
  })

  it('skips vnodes whose tag is a symbol other than Fragment', () => {
    const symVnode = { tag: Symbol('unknown'), props: {}, children: [] }
    expect(stateSnapshot(symVnode as any)).toBeNull()
  })
})

describe('stateSnapshot — integration shape', () => {
  it('captures a Calculator-like tree structure', () => {
    const tree = vnode('div', { class: 'calc' }, [
      vnode('form', { 'data-state-on-submit': JSON.stringify({ id: 'calc.save', beArgs: {} }) }, [
        vnode('input', { 'data-state-model': 'calc.num1' }),
        vnode('span', { 'data-state-text': 'calc.sum' }),
      ]),
      vnode('ul', {
        'data-state-each': 'calc.calculations',
        'data-state-key': 'id',
      }, [
        vnode('template', { 'data-each-template': '' }),
      ]),
    ])

    const snap = stateSnapshot(tree as any) as any
    expect(snap.tag).toBe('div')
    expect(snap.props).toEqual({})
    expect(snap.children).toHaveLength(2)
    expect(snap.children[0].tag).toBe('form')
    expect(snap.children[0].props['data-state-on-submit']).toBeDefined()
    expect(snap.children[1].props['data-state-each']).toBe('calc.calculations')
  })
})

describe('stateSnapshot — undefined children edge cases', () => {
  it('handles an element with no props field (v.props ?? {} fallback)', () => {
    // `props` omitted entirely → v.props is undefined
    // → `Object.entries(v.props ?? {})` hits the `{}` fallback branch
    const node = { tag: 'div' }  // no props, no children
    const snap = stateSnapshot(node as any) as any
    expect(snap).toEqual({ tag: 'div', props: {}, children: [] })
  })

  it('handles an element with undefined children (no children field)', () => {
    // `children` omitted from the vnode — v.children is undefined.
    // `v.children ?? null` returns null → stateSnapshot(null) → null
    // → outer children ternary: `children === null ? [] : ...` → []
    const node = { tag: 'div', props: {} }
    const snap = stateSnapshot(node as any) as any
    expect(snap.tag).toBe('div')
    expect(snap.props).toEqual({})
    expect(snap.children).toEqual([])
  })

  it('handles a fragment with undefined children (no children field)', () => {
    // `v.children ?? null` → null → stateSnapshot(null) → null
    // Fragment delegates to children; null children → null result
    const node = { tag: Fragment, props: {} }
    expect(stateSnapshot(node as any)).toBeNull()
  })
})

describe('stateSnapshot — single non-array children', () => {
  it('handles a single vnode child (not wrapped in array)', () => {
    // stateSnapshot(singleChild) returns a single object (not array)
    // → outer ternary `Array.isArray(children) ? children : [children]`
    //   hits the `[children]` fallback branch
    const singleChild = { tag: 'span', props: { 'data-state-text': 'x' }, children: [] }
    const node = { tag: 'div', props: {}, children: singleChild }
    const snap = stateSnapshot(node as any) as any
    expect(snap.children).toHaveLength(1)
    expect(snap.children[0].tag).toBe('span')
    expect(snap.children[0].props).toEqual({ 'data-state-text': 'x' })
  })
})

describe('stateSnapshot — function-tagged elements (Hono /dom intrinsics)', () => {
  it('treats lowercase-named function tags as elements', () => {
    const formFn = function form() { }
    const node = {
      tag: formFn,
      props: { class: 'calc-form', 'data-state-on-submit': '{"id":"x"}' },
      children: [],
    }
    const snap = stateSnapshot(node as any) as any
    expect(snap).not.toBeNull()
    expect(snap.tag).toBe('form')          // ← string, not the function
    expect(snap.props['data-state-on-submit']).toBe('{"id":"x"}')
  })

  it('descends into function-tagged element children', () => {
    const formFn = function form() { }
    const inputFn = function input() { }
    const inner = { tag: inputFn, props: { 'data-state-model': 'x.y' }, children: [] }
    const outer = { tag: formFn, props: {}, children: [inner] }
    const snap = stateSnapshot(outer as any) as any
    expect(snap.children).toHaveLength(1)
    expect(snap.children[0].tag).toBe('input')  // ← string, not the function
  })

  it('still skips capitalized function tags (user components)', () => {
    const MyComponent = function MyComponent() { }
    const node = { tag: MyComponent, props: {}, children: [] }
    expect(stateSnapshot(node as any)).toBeNull()
  })
})
