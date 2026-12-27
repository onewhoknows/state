/** @jsxImportSource hono/jsx */

// src/be/each/each.test.tsx

import { describe, it, expect, vi } from 'vitest'
import { Fragment } from 'hono/jsx'
import { each } from './each.tsx'
import { signal } from '../../fe/signal.ts'
import { walkTopLevelElements } from '../walkVnode.ts'
import type { Signal } from '../../types.ts'

type Item = { id: string; name: string; count: number }

function setupList(items: Item[]): Signal<Item[]> {
  const list = signal(items)
  Object.assign(list, { __id: 'test.list' })
  return list
}

function collectElements(vnode: any): any[] {
  const out: any[] = []
  walkTopLevelElements(vnode, (el) => out.push(el))
  return out
}

// ─── basic end-to-end ────────────────────────────────────────────────

describe('each — basic integration', () => {
  it('renders one row per item with data-each-item attributes', () => {
    const list = setupList([
      { id: 'a', name: 'Alice', count: 1 },
      { id: 'b', name: 'Bob', count: 2 },
    ])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    }) as any

    const rows = vnode.children.slice(0, -1)
    expect(rows).toHaveLength(2)
    expect(rows[0].props['data-each-item']).toBe('a')
    expect(rows[1].props['data-each-item']).toBe('b')
  })

  it('sets data-state-each and data-state-key on the wrapper', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 1 }])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    }) as any

    expect(vnode.props['data-state-each']).toBe('test.list')
    expect(vnode.props['data-state-key']).toBe('id')
  })

  it('renders the template row with __KEY__ placeholder', () => {
    const list = setupList([])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    }) as any

    const template = vnode.children[0]
    expect(template.tag).toBe('template')
    expect(template.props['data-each-template']).toBeDefined()

    const templateElements = collectElements(template.children)
    expect(templateElements).toHaveLength(1)
    expect(templateElements[0].props['data-each-item']).toBe('__KEY__')
  })

  it('renders only the template for an empty list', () => {
    const list = setupList([])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    }) as any

    expect(vnode.children).toHaveLength(1) // only the template
  })

  it('row() returns the item snapshot for real rows', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 5 }])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => {
        const item = row()
        // Template row has undefined — guard so render doesn't throw
        return <div>{item ? item.name : ''}</div>
      },
    }) as any

    expect(vnode.children[0].props.children).toBe('Alice')
  })
})

// ─── fragment rows ───────────────────────────────────────────────────

describe('each — fragment rows', () => {
  it('applies data-each-item to all top-level elements of a fragment', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 1 }])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => (
        <>
          <dt>{row('name').get()}</dt>
          <dd>{row('count').get()}</dd>
        </>
      ),
    }) as any

    const rows = vnode.children.slice(0, -1)
    expect(rows).toHaveLength(1)
    expect(rows[0].tag).toBe(Fragment)
    expect(rows[0].children[0].props['data-each-item']).toBe('a')
    expect(rows[0].children[1].props['data-each-item']).toBe('a')
  })

  it('handles deeply nested fragments', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 1 }])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => (
        <>
          <dt>{row('name').get()}</dt>
          <>
            <dd>{row('count').get()}</dd>
          </>
        </>
      ),
    }) as any

    const rows = vnode.children.slice(0, -1)
    const elements = collectElements(rows[0])
    expect(elements).toHaveLength(2)
    expect(elements[0].props['data-each-item']).toBe('a')
    expect(elements[1].props['data-each-item']).toBe('a')
  })
})

// ─── wrapper integration ─────────────────────────────────────────────

describe('each — wrapper integration', () => {
  it('uses the user-provided wrapper element', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 1 }])
    const vnode = each({
      list,
      key: 'id',
      wrapper: <ul id="my-list" class="list-class" />,
      render: (row) => <li>{row('name').get()}</li>,
    }) as any

    expect(vnode.tag).toBe('ul')
    expect(vnode.props['id']).toBe('my-list')
    expect(vnode.props['class']).toBe('list-class')
    expect(vnode.props['data-state-each']).toBe('test.list')
  })

  it('preserves existing children of the user wrapper', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 1 }])
    const vnode = each({
      list,
      key: 'id',
      wrapper: <ul><li class="header">Header</li></ul>,
      render: (row) => <li>{row('name').get()}</li>,
    }) as any

    expect(vnode.children).toHaveLength(3)
    expect(vnode.children[0].props['class']).toBe('header')
    expect(vnode.children[1].props['data-each-item']).toBe('a')
  })

  it('uses a default <div> wrapper when none is provided', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 1 }])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => <span>{row('name').get()}</span>,
    }) as any

    expect(vnode.tag).toBe('div')
    expect(vnode.props['data-state-each']).toBe('test.list')
  })
})

// ─── numeric + boolean keys through the pipeline ─────────────────────

describe('each — numeric and boolean keys', () => {
  it('works with numeric key values', () => {
    const list = signal([
      { id: 1, name: 'One' },
      { id: 2, name: 'Two' },
    ])
    Object.assign(list, { __id: 'test.list' })

    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    }) as any

    const rows = vnode.children.slice(0, -1)
    expect(rows[0].props['data-each-item']).toBe('1')
    expect(rows[1].props['data-each-item']).toBe('2')
  })

  it('works with boolean key values', () => {
    const list = signal([
      { id: false, name: 'No' },
      { id: true, name: 'Yes' },
    ])
    Object.assign(list, { __id: 'test.list' })

    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    }) as any

    const rows = vnode.children.slice(0, -1)
    expect(rows[0].props['data-each-item']).toBe('false')
    expect(rows[1].props['data-each-item']).toBe('true')
  })

  it('accepts numeric zero as a key', () => {
    const list = signal([{ id: 0, name: 'Zero' }])
    Object.assign(list, { __id: 'test.list' })

    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    }) as any

    expect(vnode.children[0].props['data-each-item']).toBe('0')
  })

  it('accepts distinct keys that map to distinct strings', () => {
    const list = signal([
      { id: 'a', name: 'A' },
      { id: 1, name: 'Numeric' },
      { id: true, name: 'Boolean' },
    ])
    Object.assign(list, { __id: 'test.list' })

    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    }) as any

    const rows = vnode.children.slice(0, -1)
    expect(rows.map((r: any) => r.props['data-each-item'])).toEqual(['a', '1', 'true'])
  })
})

// ─── _index exposed on the accessor ──────────────────────────────────

describe('each — _index', () => {
  it('passes 0-based _index on the accessor for each real row, -1 for template', () => {
    const list = setupList([
      { id: 'a', name: 'Alice', count: 1 },
      { id: 'b', name: 'Bob', count: 2 },
      { id: 'c', name: 'Carol', count: 3 },
    ])
    const indices: number[] = []
    each({
      list,
      key: 'id',
      render: (row) => {
        indices.push(row._index)
        return <div>{row('name').get()}</div>
      },
    })
    // 3 real rows → [0, 1, 2]; template runs last → -1
    expect(indices).toEqual([0, 1, 2, -1])
  })

  it('row._index matches array position at render time', () => {
    const list = setupList([
      { id: 'first', name: 'A', count: 1 },
      { id: 'second', name: 'B', count: 2 },
      { id: 'third', name: 'C', count: 3 },
    ])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div data-idx={row._index}>{row('name').get()}</div>,
    }) as any

    const rows = vnode.children.slice(0, -1)
    expect(rows[0].props['data-idx']).toBe(0)
    expect(rows[1].props['data-idx']).toBe(1)
    expect(rows[2].props['data-idx']).toBe(2)
  })

  it('row(field)._index matches row._index', () => {
    const list = setupList([
      { id: 'a', name: 'Alice', count: 1 },
      { id: 'b', name: 'Bob', count: 2 },
    ])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => <div data-idx={row('name')._index}>{row('name').get()}</div>,
    }) as any

    const rows = vnode.children.slice(0, -1)
    expect(rows[0].props['data-idx']).toBe(0)
    expect(rows[1].props['data-idx']).toBe(1)
  })

  it('_index supports move() usage — up-button disabled for row 0', () => {
    const list = setupList([
      { id: 'a', name: 'Alice', count: 1 },
      { id: 'b', name: 'Bob', count: 2 },
    ])
    const vnode = each({
      list,
      key: 'id',
      render: (row) => (
        <div>
          <button disabled={row._index === 0} data-move-up={row._index}>↑</button>
        </div>
      ),
    }) as any

    const rows = vnode.children.slice(0, -1)
    expect(rows[0].props.children.props.disabled).toBe(true)
    expect(rows[1].props.children.props.disabled).toBe(false)
    expect(rows[0].props.children.props['data-move-up']).toBe(0)
    expect(rows[1].props.children.props['data-move-up']).toBe(1)
  })

  it('empty list still passes _index = -1 to the template row', () => {
    const list = setupList([])
    const indices: number[] = []
    each({
      list,
      key: 'id',
      render: (row) => {
        indices.push(row._index)
        return <div />
      },
    })
    expect(indices).toEqual([-1])
  })
})

// ─── integration — validation runs before render ─────────────────────

describe('each — validation ordering', () => {
  it('validates keys before calling the render callback', () => {
    const renderSpy = vi.fn(() => <div />)
    const list = setupList([
      { id: 'a', name: 'Alice', count: 1 },
      { id: 'a', name: 'Bob', count: 2 },
    ])

    expect(() => each({
      list,
      key: 'id',
      render: renderSpy as any,
    })).toThrow(/duplicate key/)

    // render never called — validation fired first
    expect(renderSpy).not.toHaveBeenCalled()
  })

  it('propagates duplicate key error through each()', () => {
    const list = setupList([
      { id: 'a', name: 'Alice', count: 1 },
      { id: 'a', name: 'Bob', count: 2 },
    ])
    expect(() => each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    })).toThrow(/duplicate key "a"/)
  })

  it('propagates missing key error through each()', () => {
    const list = setupList([
      { id: undefined as unknown as string, name: 'No Id', count: 0 },
    ])
    expect(() => each({
      list,
      key: 'id',
      render: (row) => <div>{row('name').get()}</div>,
    })).toThrow(/missing a value for key field "id"/)
  })
})

// ─── integration — error propagation from child modules ──────────────

describe('each — error propagation', () => {
  it('propagates renderEachItem errors for real rows', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 1 }])
    expect(() => each({
      list,
      key: 'id',
      render: () => 'text' as any,
    })).toThrow(/render must return an element or fragment/)
  })

  it('propagates renderEachItem errors for the template row', () => {
    const list = setupList([{ id: 'a', name: 'Alice', count: 1 }])
    expect(() => each({
      list,
      key: 'id',
      render: (row) => row.__eachItemKey === '__KEY__' ? null as any : <div />,
    })).toThrow(/render must return an element or fragment/)
  })

  it('propagates buildWrapper errors for fragment wrapper', () => {
    const list = setupList([])
    expect(() => each({
      list,
      key: 'id',
      wrapper: <><div /></>,
      render: (row) => <div />,
    })).toThrow(/wrapper must be an element/)
  })

  it('propagates buildWrapper errors for non-element wrapper', () => {
    const list = setupList([])
    expect(() => each({
      list,
      key: 'id',
      wrapper: 'text' as any,
      render: (row) => <div />,
    })).toThrow(/wrapper must be an element/)
  })
})
