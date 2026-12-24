/** @jsxImportSource hono/jsx */
// src/be/each/renderRow.test.tsx

import { describe, it, expect } from 'vitest'
import { Fragment } from 'hono/jsx'
import { renderRow } from './renderRow.ts'
import { makeRow, makeTemplateRow } from '../makeRow.ts'
import { walkTopLevelElements } from '../walkVnode.ts'

type Item = { id: string; name: string }

function collectElements(vnode: any): any[] {
  const out: any[] = []
  walkTopLevelElements(vnode, (el) => out.push(el))
  return out
}

describe('renderRow — element rows', () => {
  it('applies data-each-row to a single element', () => {
    const vnode = renderRow<Item>(
      (row) => <div>{row('name').get()}</div>,
      makeRow('a', { id: 'a', name: 'Alice' }),
      'a',
    ) as any
    expect(vnode.props['data-each-row']).toBe('a')
  })

  it('passes the row accessor to the render callback', () => {
    let received: any
    renderRow<Item>(
      (row) => { received = row; return <div /> },
      makeRow('a', { id: 'a', name: 'Alice' }),
      'a',
    )
    expect(received.__kind).toBe('row')
    expect(received.__rowKey).toBe('a')
  })
})

describe('renderRow — fragment rows', () => {
  it('applies data-each-row to all top-level elements of a fragment', () => {
    const vnode = renderRow<Item>(
      (row) => (
        <>
          <dt>{row('name').get()}</dt>
          <dd>{row('id').get()}</dd>
        </>
      ),
      makeRow('a', { id: 'a', name: 'Alice' }),
      'a',
    ) as any
    expect(vnode.tag).toBe(Fragment)
    expect(vnode.children[0].props['data-each-row']).toBe('a')
    expect(vnode.children[1].props['data-each-row']).toBe('a')
  })

  it('handles deeply nested fragments', () => {
    const vnode = renderRow<Item>(
      (row) => (
        <>
          <dt>{row('name').get()}</dt>
          <>
            <dd>{row('id').get()}</dd>
          </>
        </>
      ),
      makeRow('a', { id: 'a', name: 'Alice' }),
      'a',
    )
    const elements = collectElements(vnode)
    expect(elements).toHaveLength(2)
    expect(elements[0].props['data-each-row']).toBe('a')
    expect(elements[1].props['data-each-row']).toBe('a')
  })
})

describe('renderRow — template placeholder', () => {
  it('applies __KEY__ placeholder for template rows', () => {
    const vnode = renderRow<Item>(
      (row) => <div>{row('name').get()}</div>,
      makeTemplateRow<Item>(),
      '__KEY__',
    ) as any
    expect(vnode.props['data-each-row']).toBe('__KEY__')
  })
})

describe('renderRow — errors', () => {
  it('throws when render returns a string', () => {
    expect(() => renderRow<Item>(
      () => 'text' as any,
      makeRow('a', { id: 'a', name: 'Alice' }),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns null', () => {
    expect(() => renderRow<Item>(
      () => null as any,
      makeRow('a', { id: 'a', name: 'Alice' }),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns a number', () => {
    expect(() => renderRow<Item>(
      () => 42 as any,
      makeRow('a', { id: 'a', name: 'Alice' }),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns a fragment with only text children', () => {
    expect(() => renderRow<Item>(
      () => <>text</>,
      makeRow('a', { id: 'a', name: 'Alice' }),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })
})
