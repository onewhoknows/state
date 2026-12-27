/** @jsxImportSource hono/jsx */

// src/be/each/renderEachItem.test.tsx

import { describe, it, expect } from 'vitest'
import { Fragment } from 'hono/jsx'
import { renderEachItem } from './renderEachItem.ts'
import { makeEachItem, makeTemplateEachItem } from '../makeEachItem.ts'
import { walkTopLevelElements } from '../walkVnode.ts'

type Item = { id: string; name: string }

function collectElements(vnode: any): any[] {
  const out: any[] = []
  walkTopLevelElements(vnode, (el) => out.push(el))
  return out
}

describe('renderEachItem — element rows', () => {
  it('applies data-each-item to a single element', () => {
    const vnode = renderEachItem<Item>(
      (row) => <div>{row('name').get()}</div>,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    ) as any
    expect(vnode.props['data-each-item']).toBe('a')
  })

  it('passes the row accessor to the render callback', () => {
    let received: any
    renderEachItem<Item>(
      (row) => { received = row; return <div /> },
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    )
    expect(received.__kind).toBe('row')
    expect(received.__eachItemKey).toBe('a')
  })
})

describe('renderEachItem — fragment rows', () => {
  it('applies data-each-item to all top-level elements of a fragment', () => {
    const vnode = renderEachItem<Item>(
      (row) => (
        <>
          <dt>{row('name').get()}</dt>
          <dd>{row('id').get()}</dd>
        </>
      ),
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    ) as any
    expect(vnode.tag).toBe(Fragment)
    expect(vnode.children[0].props['data-each-item']).toBe('a')
    expect(vnode.children[1].props['data-each-item']).toBe('a')
  })

  it('handles deeply nested fragments', () => {
    const vnode = renderEachItem<Item>(
      (row) => (
        <>
          <dt>{row('name').get()}</dt>
          <>
            <dd>{row('id').get()}</dd>
          </>
        </>
      ),
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    )
    const elements = collectElements(vnode)
    expect(elements).toHaveLength(2)
    expect(elements[0].props['data-each-item']).toBe('a')
    expect(elements[1].props['data-each-item']).toBe('a')
  })
})

describe('renderEachItem — template placeholder', () => {
  it('applies __KEY__ placeholder for template rows', () => {
    const vnode = renderEachItem<Item>(
      (row) => <div>{row('name').get()}</div>,
      makeTemplateEachItem<Item>(),
      '__KEY__',
      -1,
    ) as any
    expect(vnode.props['data-each-item']).toBe('__KEY__')
  })
})

describe('renderEachItem — feIndex', () => {
  it('forwards feIndex to render callback as 2nd arg', () => {
    let received: number | undefined
    renderEachItem<Item>(
      (_row, feIndex) => { received = feIndex; return <div /> },
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    )
    expect(received).toBe(0)
  })

  it('forwards arbitrary positive index (e.g. 42)', () => {
    let received: number | undefined
    renderEachItem<Item>(
      (_row, feIndex) => { received = feIndex; return <div /> },
      makeEachItem('z', { id: 'z', name: 'Zed' }),
      'z',
      42,
    )
    expect(received).toBe(42)
  })

  it('forwards -1 sentinel for template rows', () => {
    let received: number | undefined
    renderEachItem<Item>(
      (_row, feIndex) => { received = feIndex; return <div /> },
      makeTemplateEachItem<Item>(),
      '__KEY__',
      -1,
    )
    expect(received).toBe(-1)
  })

  it('a 1-arg render callback (ignoring feIndex) still works', () => {
    const vnode = renderEachItem<Item>(
      (row) => <div>{row('name').get()}</div>,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    ) as any
    expect(vnode.props['data-each-item']).toBe('a')
  })
})

describe('renderEachItem — errors', () => {
  it('throws when render returns a string', () => {
    expect(() => renderEachItem<Item>(
      () => 'text' as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns null', () => {
    expect(() => renderEachItem<Item>(
      () => null as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns a number', () => {
    expect(() => renderEachItem<Item>(
      () => 42 as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns a fragment with only text children', () => {
    expect(() => renderEachItem<Item>(
      () => <>text</>,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
      0,
    )).toThrow(/render must return an element or fragment/)
  })
})
