/** @jsxImportSource hono/jsx */

// src/be/each/renderEachItem.test.tsx

import { describe, it, expect } from 'vitest'
import { Fragment } from 'hono/jsx'
import { renderEachItem } from './renderEachItem.ts'
import { makeEachItem, makeTemplateEachItem } from '../../makeEachItem/makeEachItem.ts'
import { walkTopLevelElements } from '../walkVnode.ts'

type Item = { id: string; name: string }

function collectElements(vnode: any): any[] {
  const out: any[] = []
  walkTopLevelElements(vnode, (el) => out.push(el))
  return out
}

describe('renderEachItem — element children', () => {
  it('applies data-each-item to a single element', () => {
    const vnode = renderEachItem<Item>(
      (feEachItem) => <div>{feEachItem('name').get()}</div>,
      makeEachItem('a', { id: 'a', name: 'Alice' }, 0),
      'a',
    ) as any
    expect(vnode.props['data-each-item']).toBe('a')
  })

  it('passes the feEachItem accessor to the render callback', () => {
    let received: any
    renderEachItem<Item>(
      (feEachItem) => { received = feEachItem; return <div /> },
      makeEachItem('a', { id: 'a', name: 'Alice' }, 0),
      'a',
    )
    expect(received.__kind).toBe('feEachItem')
    expect(received.__eachItemKey).toBe('a')
  })

  it('exposes _index to the render callback via the accessor', () => {
    let received: number | undefined
    renderEachItem<Item>(
      (feEachItem) => { received = feEachItem.__index; return <div /> },
      makeEachItem('a', { id: 'a', name: 'Alice' }, 3),
      'a',
    )
    expect(received).toBe(3)
  })

  it('exposes _index to the render callback via feEachItem(field)', () => {
    let received: number | undefined
    renderEachItem<Item>(
      (feEachItem) => { received = feEachItem('name').__index; return <div /> },
      makeEachItem('a', { id: 'a', name: 'Alice' }, 3),
      'a',
    )
    expect(received).toBe(3)
  })
})

describe('renderEachItem — fragment children', () => {
  it('applies data-each-item to all top-level elements of a fragment', () => {
    const vnode = renderEachItem<Item>(
      (feEachItem) => <>
        <dt>{feEachItem('name').get()}</dt>
        <dd>{feEachItem('id').get()}</dd>
      </>,
      makeEachItem('a', { id: 'a', name: 'Alice' }, 0),
      'a',
    ) as any
    expect(vnode.tag).toBe(Fragment)
    expect(vnode.children[0].props['data-each-item']).toBe('a')
    expect(vnode.children[1].props['data-each-item']).toBe('a')
  })

  it('handles deeply nested fragments', () => {
    const vnode = renderEachItem<Item>(
      (feEachItem) => <>
        <dt>{feEachItem('name').get()}</dt>
        <>
          <dd>{feEachItem('id').get()}</dd>
        </>
      </>,
      makeEachItem('a', { id: 'a', name: 'Alice' }, 0),
      'a',
    )
    const elements = collectElements(vnode)
    expect(elements).toHaveLength(2)
    expect(elements[0].props['data-each-item']).toBe('a')
    expect(elements[1].props['data-each-item']).toBe('a')
  })
})

describe('renderEachItem — template placeholder', () => {
  it('applies __KEY__ placeholder for template feEachItems', () => {
    const vnode = renderEachItem<Item>(
      (feEachItem) => <div>{feEachItem('name').get()}</div>,
      makeTemplateEachItem<Item>(),
      '__KEY__',
    ) as any
    expect(vnode.props['data-each-item']).toBe('__KEY__')
  })

  it('template accessor _index is -1', () => {
    let received: number | undefined
    renderEachItem<Item>(
      (feEachItem) => { received = feEachItem.__index; return <div /> },
      makeTemplateEachItem<Item>(),
      '__KEY__',
    )
    expect(received).toBe(-1)
  })
})

describe('renderEachItem — errors', () => {
  it('throws when render returns a string', () => {
    expect(() => renderEachItem<Item>(
      () => 'text' as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }, 0),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns null', () => {
    expect(() => renderEachItem<Item>(
      () => null as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }, 0),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns a number', () => {
    expect(() => renderEachItem<Item>(
      () => 42 as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }, 0),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns a fragment with only text children', () => {
    expect(() => renderEachItem<Item>(
      () => <>text</>,
      makeEachItem('a', { id: 'a', name: 'Alice' }, 0),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })
})
