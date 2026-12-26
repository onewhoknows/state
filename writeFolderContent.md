# .gitignore
node_modules
vitest/coverage.json
TODO.md


---

# package.json
{
  "name": "@onewhoknows/state",
  "version": "0.1.0",
  "type": "module",
  "license": "MIT",
  "author": "https://github.com/onewhoknows",
  "homepage": "https://github.com/onewhoknows/state#readme",
  "description": "Type-safe, JSON-serializable, reactive state for Hono applications!",
  "exports": {
    "./fe": {
      "types": "./dist/fe/index.d.ts",
      "import": "./dist/fe/index.js"
    },
    "./be": {
      "types": "./dist/be/index.d.ts",
      "import": "./dist/be/index.js"
    },
    "./compile": {
      "types": "./dist/compile/index.d.ts",
      "import": "./dist/compile/index.js"
    },
    "./ssr": {
      "types": "./dist/ssr/index.d.ts",
      "import": "./dist/ssr/index.js"
    },
    "./testing": {
      "types": "./dist/testing/index.d.ts",
      "import": "./dist/testing/index.js"
    },
    "./vite": {
      "types": "./dist/vite/vite.d.ts",
      "import": "./dist/vite/vite.js"
    }
  },
  "publishConfig": {
    "access": "public"
  },
  "files": [
    "src",
    "dist",
    "!src/**/*.test.ts",
    "vitest/badge.svg",
    "vitest/vitest.config.ts"
  ],
  "bin": {
    "state": "./dist/bin/bin.js"
  },
  "scripts": {
    "prepublishOnly": "npm run build",
    "lib:pack": "npm run build && scripts lib:pack",
    "git:push": "npm run build && scripts git:push",
    "build": "npm run lib:build && scripts test:build",
    "lib:build": "scripts lib:build src/fe/index.ts src/be/index.ts src/compile/index.ts src/ssr/index.ts src/vite/statePlugin.ts src/testing/index.ts"
  },
  "peerDependencies": {
    "esbuild": ">=0.20",
    "hono": ">=5",
    "vite": ">=6"
  },
  "peerDependenciesMeta": {
    "esbuild": {
      "optional": true
    },
    "hono": {
      "optional": true
    },
    "vite": {
      "optional": true
    }
  },
  "devDependencies": {
    "@onewhoknows/scripts": "^1.0.0",
    "@types/node": "^26.0.0",
    "@vitest/coverage-v8": "^5.0.0",
    "esbuild": "^0.28.0",
    "hono": "^5.0.0",
    "jsdom": "^31.3.0",
    "typescript": "^7.0.0",
    "vitest": "^5.0.0"
  }
}


---

# src/be/each/buildWrapper.test.tsx
/** @jsxImportSource hono/jsx */
// src/be/each/buildWrapper.test.tsx

import { describe, it, expect } from 'vitest'
import { buildWrapper } from './buildWrapper.tsx'

describe('buildWrapper — default wrapper', () => {
  it('creates a <div> when wrapper is undefined', () => {
    const template = <template data-each-template="" />
    const vnode = buildWrapper(undefined, 'test.list', 'id', [<div />], template) as any
    expect(vnode.tag).toBe('div')
  })

  it('sets data-state-each and data-state-key on the default wrapper', () => {
    const template = <template data-each-template="" />
    const vnode = buildWrapper(undefined, 'test.list', 'id', [<div />], template) as any
    expect(vnode.props['data-state-each']).toBe('test.list')
    expect(vnode.props['data-state-key']).toBe('id')
  })

  it('combines rows + template as children', () => {
    const row1 = <div />
    const row2 = <span />
    const template = <template data-each-template="" />
    const vnode = buildWrapper(undefined, 'test.list', 'id', [row1, row2], template) as any
    expect(vnode.children).toHaveLength(3)
    expect(vnode.children[0]).toBe(row1)
    expect(vnode.children[1]).toBe(row2)
    expect(vnode.children[2]).toBe(template)
  })
})

describe('buildWrapper — user wrapper', () => {
  it('uses the user-provided wrapper element', () => {
    const template = <template data-each-template="" />
    const userWrapper = <ul id="my-list" class="list-class" />
    const vnode = buildWrapper(userWrapper, 'test.list', 'id', [], template) as any
    expect(vnode.tag).toBe('ul')
    expect(vnode.props['id']).toBe('my-list')
    expect(vnode.props['class']).toBe('list-class')
    expect(vnode.props['data-state-each']).toBe('test.list')
    expect(vnode.props['data-state-key']).toBe('id')
  })

  it('preserves existing children of the user wrapper', () => {
    const template = <template data-each-template="" />
    const userWrapper = <ul><li class="header">Header</li></ul>
    const row = <li class="row" />
    const vnode = buildWrapper(userWrapper, 'test.list', 'id', [row], template) as any
    expect(vnode.children).toHaveLength(3)
    expect(vnode.children[0].props['class']).toBe('header')
    expect(vnode.children[1]).toBe(row)
  })

  it('handles user wrapper with no existing children', () => {
    const template = <template data-each-template="" />
    const userWrapper = <ul />
    const row = <li />
    const vnode = buildWrapper(userWrapper, 'test.list', 'id', [row], template) as any
    expect(vnode.children).toHaveLength(2)
    expect(vnode.children[0]).toBe(row)
    expect(vnode.children[1]).toBe(template)
  })

  it('handles user wrapper with non-array children (defensive)', () => {
    const template = <template data-each-template="" />
    const fakeWrapper = {
      tag: 'ul',
      props: {},
      children: undefined,
      key: undefined,
      isEscaped: true,
    }
    const row = <li />
    const vnode = buildWrapper(fakeWrapper as any, 'test.list', 'id', [row], template) as any
    expect(vnode.children).toHaveLength(2)
    expect(vnode.children[0]).toBe(row)
    expect(vnode.children[1]).toBe(template)
  })
})

describe('buildWrapper — errors', () => {
  it('throws when wrapper is a fragment', () => {
    const template = <template data-each-template="" />
    expect(() => buildWrapper(<><div /></>, 'test.list', 'id', [], template))
      .toThrow(/wrapper must be an element/)
  })

  it('throws when wrapper is a string', () => {
    const template = <template data-each-template="" />
    expect(() => buildWrapper('text' as any, 'test.list', 'id', [], template))
      .toThrow(/wrapper must be an element/)
  })

  it('throws when wrapper is a number', () => {
    const template = <template data-each-template="" />
    expect(() => buildWrapper(42 as any, 'test.list', 'id', [], template))
      .toThrow(/wrapper must be an element/)
  })

  it('throws when wrapper is null', () => {
    const template = <template data-each-template="" />
    expect(() => buildWrapper(null as any, 'test.list', 'id', [], template))
      .toThrow(/wrapper must be an element/)
  })
})


---

# src/be/each/buildWrapper.tsx
// src/be/each/buildWrapper.tsx
//
// Build the wrapper element for each(). Uses the user-provided wrapper (must
// be an element — fragment/text throw) or a default <div>. Preserves any
// existing children of the user wrapper, appends rows + template, sets
// data-state-each + data-state-key.

import type { Child } from 'hono/jsx'
import { isElement } from '../walkVnode.ts'

export function buildWrapper(
  wrapper: Child | undefined,
  listId: string,
  keyField: string,
  rows: Child[],
  template: Child,
): Child {
  let w: any
  if (wrapper === undefined) {
    w = <div />
  } else {
    if (!isElement(wrapper)) {
      throw new Error(
        `each: wrapper must be an element (not a fragment or text). Got ${typeof wrapper}.`,
      )
    }
    w = wrapper
  }

  const existingChildren = Array.isArray(w.children) ? w.children : []
  const allChildren = [...existingChildren, ...rows, template]
  w.props['data-state-each'] = listId
  w.props['data-state-key'] = keyField
  w.props['children'] = allChildren
  w.children = allChildren

  return w
}


---

# src/be/each/each.test.tsx
/** @jsxImportSource hono/jsx */
// src/be/each/each.test.tsx

import { describe, it, expect, vi } from 'vitest'
import { Fragment } from 'hono/jsx'
import { each } from './each.tsx'
import { signal } from '../../fe/signal.ts'
import { walkTopLevelElements } from '../walkVnode.ts'
import type { Signal } from '../../fe/types.ts'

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


---

# src/be/each/each.tsx
// src/be/each/each.tsx
//
// Server-side render for `each()`. Orchestrates:
// 1. Validate keys (unique, non-null)
// 2. Render each row with data-each-item attribute
// 3. Render the template row (key = __KEY__ placeholder) in a <template>
// 4. Build the wrapper with rows + template as children

import type { Child } from 'hono/jsx'
import { getId } from '../ids.ts'
import { makeEachItem, makeTemplateEachItem } from '../makeEachItem.ts'
import { validateKeys } from './validateKeys.ts'
import { renderEachItem } from './renderEachItem.ts'
import { buildWrapper } from './buildWrapper.tsx'
import type { EachConfig } from '../../types.ts'

export function each<T>(config: EachConfig<T>): Child {
  const { list, key, render, wrapper } = config
  const listId = getId(list, 'each')
  const keyField = String(key)

  const items = list.get()
 
  validateKeys(items as Array<Record<string, unknown>>, keyField)

  const eachItems: Child[] = items.map((item) => {
    const keyValue = (item as Record<string, unknown>)[keyField] as string | number
    return renderEachItem(render, makeEachItem(keyValue, item), String(keyValue))
  })

  const templateContent = renderEachItem(render, makeTemplateEachItem<T>(), '__KEY__')

  const template = (
    <template data-each-template="">
      {templateContent}
    </template>
  )

  return buildWrapper(wrapper, listId, keyField, eachItems, template)
}


---

# src/be/each/renderEachItem.test.tsx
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
    ) as any
    expect(vnode.props['data-each-item']).toBe('a')
  })

  it('passes the row accessor to the render callback', () => {
    let received: any
    renderEachItem<Item>(
      (row) => { received = row; return <div /> },
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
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
    ) as any
    expect(vnode.props['data-each-item']).toBe('__KEY__')
  })
})

describe('renderEachItem — errors', () => {
  it('throws when render returns a string', () => {
    expect(() => renderEachItem<Item>(
      () => 'text' as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns null', () => {
    expect(() => renderEachItem<Item>(
      () => null as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns a number', () => {
    expect(() => renderEachItem<Item>(
      () => 42 as any,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })

  it('throws when render returns a fragment with only text children', () => {
    expect(() => renderEachItem<Item>(
      () => <>text</>,
      makeEachItem('a', { id: 'a', name: 'Alice' }),
      'a',
    )).toThrow(/render must return an element or fragment/)
  })
})


---

# src/be/each/renderEachItem.ts
// src/be/each/renderEachItem.ts
//
// Render one row via the user's render callback + apply `data-each-item` to
// top-level elements. Reusable for both real rows (with an actual key value)
// and the template (with `__KEY__` as placeholder).
//
// Throws if the render callback doesn't return an element or fragment —
// bare text, null, component references, and numbers are not supported.

import type { Child } from 'hono/jsx'
import { walkTopLevelElements } from '../walkVnode.ts'
import type { EachItemAccessor } from '../../types.ts'

export function renderEachItem<T>(
  render: (row: EachItemAccessor<T>) => Child,
  rowAccessor: EachItemAccessor<T>,
  rowKeyValue: string,
): Child {
  const vnode = render(rowAccessor)
  let hasElement = false

  walkTopLevelElements(vnode, (el) => {
    hasElement = true
    el.props['data-each-item'] = rowKeyValue
  })

  if (!hasElement) {
    throw new Error(
      `each: render must return an element or fragment (got ${typeof vnode}). ` +
      `Bare text, component references, and null are not supported.`,
    )
  }

  return vnode
}


---

# src/be/each/validateKeys.ts
// src/be/each/validateKeys.ts
//
// Validate that every item has a non-null, non-empty, unique key value.
// Duplicate keys silently break reconciliation (second item wins, first
// row orphaned). Empty-string / null / undefined keys get skipped by the
// runtime row scanner — also breaks silently. Fail loudly at SSR time.
//
// Cache: WeakMap keyed by the array reference. Signal immutability means
// the same reference always has the same content — validation is idempotent
// for a given reference. Repeated renders of the same list skip validation.
//
// Assumption: arrays are treated immutably (per signal semantics — .set()
// and .update() create new references). Direct mutation of the array
// reference bypasses validation — documented limitation.

const validated = new WeakMap<readonly unknown[], Set<string>>()

export function validateKeys(
  items: Array<Record<string, unknown>>,
  keyField: string,
): void {
  let keyFields = validated.get(items)
  if (keyFields?.has(keyField)) return

  const seenKeys = new Set<string>()
  for (const item of items) {
    const keyVal = item[keyField]
    if (keyVal === undefined || keyVal === null || keyVal === '') {
      throw new Error(
        `each: item is missing a value for key field "${keyField}". ` +
        `Every item must have a non-empty, non-null key value.`,
      )
    }
    const keyStr = String(keyVal)
    if (seenKeys.has(keyStr)) {
      throw new Error(
        `each: duplicate key "${keyStr}" for field "${keyField}". ` +
        `Every item must have a unique key value.`,
      )
    }
    seenKeys.add(keyStr)
  }

  // Only reached on successful validation — cache is not populated on throw,
  // so subsequent calls with the same invalid array re-validate + re-throw.
  if (!keyFields) {
    keyFields = new Set()
    validated.set(items, keyFields)
  }
  keyFields.add(keyField)
}


---

# src/be/ids.ts
// src/be/ids.ts

import { isStateValue } from '../fe/isStateValue.ts'

export function getId(x: unknown, bindingName: string): string {
  if (isStateValue(x) && '__id' in x && typeof (x as { __id: unknown }).__id === 'string') {
    return (x as { __id: string }).__id
  }
  throw new Error(
    `@onewhoknows/state/${bindingName}: expected a value from @onewhoknows/state/compiled ` +
    `(a signal, computed, or action with an __id). Got ${typeof x}. ` +
    `This usually means you're passing a raw value from your .state.ts file — ` +
    `use the compiled proxy from '@onewhoknows/state/compiled' instead.`,
  )
}


---

# src/be/index.ts
// state/src/be/index.ts

export { EACH_FIELD_PREFIX } from './parseEachFieldId.ts'
export { each } from './each/each.tsx'
export { isRowFieldId } from './parseEachFieldId.ts'
export { model } from './model.ts'
export { onChange } from './onChange.ts'
export { onEvent } from './onEvent.ts'
export { onMount } from './onMount.ts'
export { parseEachFieldId } from './parseEachFieldId.ts'
export { setAttribute } from './setAttribute.ts'
export { setHtml } from './setHtml.ts'
export { setSignal } from './setSignal.ts'
export { setText } from './setText.ts'

export type {
  OnEventOptions,
  OnMountOptions,
  OnChangeOptions,
  ParsedEachField,
  ListenerOptions,
  EachOptions,
  FormControl,
} from '../types.ts'


---

# src/be/makeEachItem.ts
// src/be/makeEachItem.ts
//
// `makeEachItem` / `makeTemplateEachItem` — factory functions that construct the
// `EachItemAccessor<T>` passed to `each()`'s `render` callback at SSR time.
//
// `makeEachItem(keyValue, item)` — real row for an actual list item.
//   - `row()` returns the item
//   - `row('field')` returns an EachField with `__id: '__each-item__:<keyValue>:<field>'`
//
// `makeTemplateEachItem<T>()` — template row for the `<template>` element.
//   - Key value is the placeholder `__KEY__` (substituted per-row on client clone)
//   - `row('field')` returns an EachField with `__id: '__each-item__:__KEY__:<field>'`
//   - `row()` returns undefined
//
// The `subscribe` on EachField is a no-op at SSR time — Phase 5's `wireEach`
// reads the `__id` attributes and subscribes per-field via the enclosing list.
//
// Note on __id parsing: key values should not contain `:` — the runtime
// parses by the last `:` (field names are valid JS identifiers, never `:`-free).

import type { EachField, EachItemAccessor } from '../types.ts'

/**
 * Build a `EachItemAccessor<T>` for a real list item.
 * @param keyValue The value of the key field for this item (e.g. `item.id`)
 * @param item The full item
 */
export function makeEachItem<T>(keyValue: string | number, item: T): EachItemAccessor<T> {
  const row = (key?: keyof T): unknown => {
    if (key === undefined) return item
    const field: EachField<T[keyof T]> = {
      __kind: 'eachField',
      __id: `__each-item__:${keyValue}:${String(key)}`,
      __eachItemKey: keyValue,
      __field: String(key),
      get: () => item[key],
      untrack: () => item[key],
      subscribe: () => () => { },
    }
    return field
  }

  Object.assign(row, {
    __kind: 'row' as const,
    __eachItemKey: keyValue,
  })

  return row as unknown as EachItemAccessor<T>
}

/**
 * Build a template `EachItemAccessor<T>` — key value is the placeholder `__KEY__`.
 * Used to render the `<template data-each-template>` element for the client
 * to clone on new list items.
 */
export function makeTemplateEachItem<T>(): EachItemAccessor<T> {
  const row = (key?: keyof T): unknown => {
    if (key === undefined) return undefined
    const field: EachField<T[keyof T]> = {
      __kind: 'eachField',
      __id: `__each-item__:__KEY__:${String(key)}`,
      __eachItemKey: '__KEY__',
      __field: String(key),
      get: () => undefined as unknown as T[keyof T],
      untrack: () => undefined as unknown as T[keyof T],
      subscribe: () => () => { },
    }
    return field
  }

  Object.assign(row, {
    __kind: 'row' as const,
    __eachItemKey: '__KEY__',
  })

  return row as unknown as EachItemAccessor<T>
}


---

# src/be/model.ts
// src/be/model.ts
//
// Two-way binding for `<input>` and `<textarea>`. On wire, the input's value
// is set from the signal; on `input` event, the signal is set from the input.
// Type-constrained to `Signal<string>` — string inputs only. For numeric
// fields, use `onInput` with an action that parses (e.g. `Number(e.target.value)`).

import type { Signal, EachField } from '../types.ts'
import { getId } from './ids.ts'

export function model(
  signal: Signal<string> | EachField<string>,
): { 'data-state-model': string } {
  return { 'data-state-model': getId(signal, 'model') }
}

---

# src/be/onChange.ts
// src/be/onChange.ts

import type { Action, ChangeContext, EachItemAccessor } from '../types.ts'
import { getId } from './ids.ts'

// ─── Overload 1: no row ─────────────────────────────────────────────

export function onChange<
  E extends Element,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  listener: Action<[ChangeContext<E, unknown, A>], void>,
  config?: { args?: A; row?: never },
): { 'data-state-on-change': string }

// ─── Overload 2: with row ───────────────────────────────────────────

export function onChange<
  E extends Element,
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  listener: Action<[ChangeContext<E, T, A>], void>,
  config: { row: EachItemAccessor<T>; args?: A },
): { 'data-state-on-change': string }

// ─── Implementation ─────────────────────────────────────────────────

export function onChange(
  listener: Action<[ChangeContext<any, any, any>], void>,
  config?: { row?: EachItemAccessor<unknown>; args?: Record<string, unknown> },
): { 'data-state-on-change': string } {
  const payload: Record<string, unknown> = {
    id: getId(listener, 'onChange'),
  }
  if (config?.row !== undefined) payload.row = true
  if (config?.args && Object.keys(config.args).length > 0) payload.args = config.args
  return { 'data-state-on-change': JSON.stringify(payload) }
}


---

# src/be/onEvent.ts
// src/be/onEvent.ts

import { getId } from './ids.ts'
import type { Action, EventContext, KnownEventName, EachItemAccessor, ListenerOptions } from '../types.ts'

// Overload 1: no feEachItem
export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  eventName: N,
  action: Action<[EventContext<E, unknown, A>], void>,
  config?: { beArgs?: A; options?: ListenerOptions | boolean; feEachItem?: never },
): { [K in `data-state-on-${N}`]: string }

// Overload 2: with feEachItem
export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  eventName: N,
  action: Action<[EventContext<E, T, A>], void>,
  config: { feEachItem: EachItemAccessor<T>; beArgs?: A; options?: ListenerOptions | boolean },
): { [K in `data-state-on-${N}`]: string }

// Implementation
export function onEvent(
  eventName: string,
  action: Action<[EventContext<any, any, any>], void>,
  config?: {
    beArgs?: Record<string, unknown>
    options?: ListenerOptions | boolean
    feEachItem?: EachItemAccessor<unknown>
  },
): Record<string, string> {
  const payload: Record<string, unknown> = {
    id: getId(action, 'onEvent'),
    beArgs: config?.beArgs ?? {},
  }

  const opts = config?.options
  if (opts !== undefined) {
    if (typeof opts === 'boolean') {
      if (opts) payload.options = { capture: true }
    } else if (Object.keys(opts).length > 0) {
      payload.options = opts
    }
  }

  if (config?.feEachItem !== undefined) {
    payload.feEachItem = true
  }
  return { [`data-state-on-${eventName}`]: JSON.stringify(payload) }
}


---

# src/be/onMount.ts
// state/src/be/onMount.ts

import { getId } from './ids.ts'
import type { Action, MountContext, EachItemAccessor } from '../types.ts'

export function onMount<
  E extends Element,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  action: Action<[MountContext<E, unknown, A>], void>,
  config?: { args?: A; row?: never },
): { 'data-state-on-mount': string }

export function onMount<
  E extends Element,
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  action: Action<[MountContext<E, T, A>], void>,
  config: { row: EachItemAccessor<T>; args?: A },
): { 'data-state-on-mount': string }

export function onMount(
  action: Action<[MountContext<any, any, any>], void>,
  config?: { args?: Record<string, unknown>; row?: EachItemAccessor<unknown> },
): { 'data-state-on-mount': string } {
  const payload: Record<string, unknown> = {
    id: getId(action, 'onMount'),
    args: config?.args ?? {},
  }
  if (config?.row !== undefined) payload.row = true
  return { 'data-state-on-mount': JSON.stringify(payload) }
}


---

# src/be/parseEachFieldId.ts
// src/be/parseEachFieldId.ts

import type { ParsedEachField } from '../types'

// Parser for EachField __id references — the format `makeEachItem` and
// `makeTemplateEachItem` produce for `row('field')` inside `each()`'s render
// callback.
//
// Format: `__each-item__:<keyValue>:<field>`
//
// - `keyValue` — the item's key (from `item[keyField]`). May contain `:`
//   (parsed by the LAST colon — fields are valid JS identifiers, never
//   contain `:`).
// - `field` — the field name accessed via `row('field')`
//
// Template placeholders: `__KEY__` is used by `makeTemplateEachItem()` — the
// parser treats `__KEY__` as a valid key value (it's substituted per-row on
// template clone in Phase 5's `wireEach`).
//
// `wireEach` (Phase 5) uses these helpers to:
// - Detect row-field bindings (prefix check) vs normal signal/computed bindings
// - Extract keyValue + field to register the binding with the enclosing each
//   wrapper — so on list change, the wrapper re-reads the current item's
//   field value and applies it to the bound element.

export const EACH_FIELD_PREFIX = '__each-item__:'

/**
 * Parse an EachField __id into its parts.
 * Returns `null` if the id is not a row-field reference or is malformed.
 *
 * Examples:
 *   parseEachFieldId('__each-item__:abc:sum')      → { keyValue: 'abc', field: 'sum' }
 *   parseEachFieldId('__each-item__:42:name')      → { keyValue: '42', field: 'name' }
 *   parseEachFieldId('__each-item__:a:b:sum')      → { keyValue: 'a:b', field: 'sum' }
 *   parseEachFieldId('__each-item__:__KEY__:sum')  → { keyValue: '__KEY__', field: 'sum' }
 *   parseEachFieldId('calculator.sum')       → null
 */
export function parseEachFieldId(id: string): ParsedEachField | null {
  if (!id.startsWith(EACH_FIELD_PREFIX)) return null
  const rest = id.slice(EACH_FIELD_PREFIX.length)
  const lastColon = rest.lastIndexOf(':')
  if (lastColon === -1) return null
  const keyValue = rest.slice(0, lastColon)
  const field = rest.slice(lastColon + 1)
  if (!keyValue || !field) return null
  return { keyValue, field }
}

/**
 * True if the id starts with the `__each-item__:` prefix (regardless of whether
 * the rest is valid). Use `parseEachFieldId` for full validation.
 */
export function isRowFieldId(id: string): boolean {
  return id.startsWith(EACH_FIELD_PREFIX)
}


---

# src/be/setAttribute.ts
// state/src/be/setAttribute.ts

import type { Signal, Computed, EachField } from '../types.ts'
import { getId } from './ids.ts'

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean> | EachField<boolean>,
  name: string,
  value: string,
): { 'data-state-attribute': string }

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean> | EachField<boolean>,
  name: string,
  value: Signal<string> | Computed<string> | EachField<string>,
): { 'data-state-attribute': string }

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean> | EachField<boolean>,
  name: string,
  value: string | Signal<string> | Computed<string> | EachField<string>,
): { 'data-state-attribute': string } {
  const condId = getId(condition, 'setAttribute')
  if (typeof value === 'string') {
    return {
      'data-state-attribute': JSON.stringify({ condition: condId, name, value }),
    }
  }
  return {
    'data-state-attribute': JSON.stringify({
      condition: condId,
      name,
      valueSignal: getId(value, 'setAttribute'),
    }),
  }
}


---

# src/be/setHtml.ts
// src/be/setHtml.ts
//
// Bind innerHTML to a Signal<string> | Computed<string>. On wire and on every
// change, the element's innerHTML is replaced. Any data-state-* attributes
// inside the inserted HTML are automatically wired (via a wireTree walk of
// the new descendants) — so Hono-rendered HTML injected via setHtml keeps
// working: nested setText, setAttribute, onEvent, setSignal, etc.

import type { Signal, Computed, EachField } from '../types.ts'
import { getId } from './ids.ts'

export function setHtml(
  source: Signal<string> | Computed<string> | EachField<string>,
): { 'data-state-html': string } {
  return { 'data-state-html': getId(source, 'setHtml') }
}


---

# src/be/setSignal.ts
// src/be/setSignal.ts
//
// Push a Hono value (server) into a signal (client) via a per-element binding.
// Replaces the earlier global-overrides pattern — like directives, the value
// travels with the element that needs it. Multiple `setSignal` calls on the
// same element are fine (each keyed by its own signal id); repeated calls for
// the same signal follow last-wins.
//
// BE:
//   <button {...setSignal(home.name, name)} {...onEvent('click', home.greet)}>
// Hono:
//   app.get('/', c => c.render(<Example name="Alice" />))
// On wire, home.name is set to 'Alice' before other bindings subscribe.

import type { Signal } from '../types.ts'
import { getId } from './ids.ts'

export function setSignal<T>(
  signal: Signal<T>,
  value: T,
): Record<string, string> {
  const id = getId(signal, 'setSignal')
  return {
    [`data-state-set-${id}`]: JSON.stringify(value),
  }
}


---

# src/be/setText.ts
// src/be/setText.ts
//
// Binds `textContent` to a signal or computed. The client runtime subscribes
// to the source and sets `el.textContent = String(value)` on every change.
//
// Accepts Signal<T> | Computed<T> for any T — the runtime stringifies. This
// is the simplest binding for displaying a value.

import type { Signal, Computed, EachField } from '../types.ts'
import { getId } from './ids.ts'

export function setText<T>(
  source: Signal<T> | Computed<T> | EachField<T>,
): { 'data-state-text': string } {
  return { 'data-state-text': getId(source, 'setText') }
}


---

# src/be/walkVnode.test.tsx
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


---

# src/be/walkVnode.ts
// src/be/walkVnode.ts
//
// Vnode traversal for `each()`. Handles Hono JSX's vnode shapes:
// - Element: `{ tag: string, props: {...}, children: Child[], ... }`
// - Fragment: `{ tag: Fragment (function), props: {...}, children: Child[], ... }`
// - Text: raw string
// - Number: raw number
// - Null/undefined: nothing rendered
// - Array: multiple children (from `.map()` or spread)
//
// `walkTopLevelElements` visits every element that is a *top-level* element
// within the vnode (i.e. an element at the root, or an element that's a
// direct child of a fragment). It does NOT recurse into elements — those are
// children, not top-level. This is exactly what `each` needs: the "row
// element(s)" returned by `render()` get `data-each-item`, but nested elements
// inside a row are untouched.

import { Fragment } from 'hono/jsx'
import type { Child } from 'hono/jsx'

export function isFragment(vnode: Child): boolean {
  if (vnode === null || vnode === undefined || typeof vnode !== 'object') return false
  return (vnode as { tag?: unknown }).tag === Fragment
}

export function isElement(vnode: Child): boolean {
  if (vnode === null || vnode === undefined || typeof vnode !== 'object') return false
  return typeof (vnode as { tag?: unknown }).tag === 'string'
}

export function walkTopLevelElements(vnode: Child, fn: (el: any) => void): void {
  // Arrays (e.g. from .map() results) — recurse into each entry
  if (Array.isArray(vnode)) {
    for (const child of vnode) walkTopLevelElements(child, fn)
    return
  }
  // Fragment — recurse into its children; fragment is transparent
  if (isFragment(vnode)) {
    const children = (vnode as { children?: Child[] }).children
    if (Array.isArray(children)) {
      for (const child of children) walkTopLevelElements(child, fn)
    }
    return
  }
  // Element — visit; do NOT recurse (children are nested, not top-level)
  if (isElement(vnode)) {
    fn(vnode)
    return
  }
  // Text, number, boolean, null, undefined — no-op
}


---

# src/bin/bin.ts
#!/usr/bin/env node

// src/bin/bin.ts

// Intentionally thin entrypoint: keeps the #!/usr/bin/env node shebang out of
// binImplementation.ts so Vite/Vitest can re-transform and reset modules during
// tests without colliding with the shebang on line 1. All CLI logic lives in
// binImplementation.ts and is tested there.
import { binRun } from './binImplementation.ts'

await binRun()


---

# src/bin/binImplementation.ts
// src/bin/binImplementation.ts

import path from 'node:path'
import { createRequire } from 'node:module'
import { parseArgs } from 'node:util'
import { compileAll } from '../compile/compileAll.ts'

type COMMANDS_TYPE = Record<string, (args: string[]) => void | Promise<void>>

export async function binRun(): Promise<void> {
  const COMMANDS = getCliCommands()
  const require = createRequire(import.meta.url)
  const [command, ...rest] = process.argv.slice(2)
  const invokedAs = path.basename(process.argv[1] ?? 'state')
  const version = (require('../../package.json') as { version: string }).version

  onHelpRequested({ command, invokedAs })
  onVersionRequested({ command, invokedAs, version })
  onUnknownCommandRequested({ command, COMMANDS, invokedAs })
  await onKnownCommandRequested({ rest, command, COMMANDS })
}

function getCliCommands(): COMMANDS_TYPE {
  return {
    build: buildCommand,
  }
}

async function buildCommand(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      src: { type: 'string', default: 'src' },
      out: { type: 'string', default: '.state' },
      exclude: { type: 'string', multiple: true },
    },
  })

  const result = await compileAll({
    srcDir: values.src as string,
    outDir: values.out as string,
    exclude: values.exclude as string[] | undefined,
  })

  console.log(`✅ Compiled ${result.files.length} state file(s) → ${result.indexPath}`)
}

function onHelpRequested({ command, invokedAs }: { command: string | undefined; invokedAs: string }): void {
  if (!command || command === '--help' || command === '-h') {
    showHelp({ exitCode: command ? 0 : 1, invokedAs })
  }
}

function onVersionRequested({ command, invokedAs, version }: { command?: string; invokedAs: string; version: string }): void {
  if (command === '--version' || command === '-v') {
    console.log(`${invokedAs} v${version}`)
    process.exit(0)
  }
}

function onUnknownCommandRequested({ command, COMMANDS, invokedAs }: { command: string; COMMANDS: COMMANDS_TYPE; invokedAs: string }): void {
  if (!COMMANDS[command]) {
    console.error(`Unknown command: ${command}\n`)
    showHelp({ exitCode: 1, invokedAs })
  }
}

async function onKnownCommandRequested({ rest, command, COMMANDS }: { rest: string[]; command: string; COMMANDS: COMMANDS_TYPE }): Promise<void> {
  try {
    await COMMANDS[command](rest)
  } catch (err) {
    console.error(err instanceof Error ? err.message : err)
    process.exit(1)
  }
}

function showHelp({ exitCode, invokedAs }: { exitCode: number; invokedAs: string }): never {
  console.log(`Usage: ${invokedAs} <command> [args]

Commands:
  build [--src <dir>] [--out <dir>] [--exclude <name>]...
    Compile every .state.ts file under srcDir into a .state/<base>.ts proxy.
    Defaults: --src src, --out .state. node_modules is always skipped; add
    more --exclude flags to skip additional directories.

Examples:
  ${invokedAs} build
  ${invokedAs} build --src app --out .gen
  ${invokedAs} build --exclude dist --exclude tests`)
  process.exit(exitCode)
}


---

# src/compile/__fixtures__/home.state.ts
// src/compile/__fixtures__/home.state.ts

import { signal, computed, eventListener } from './state.ts'

export const num1 = signal(0)
export const num2 = signal(0)
export const sum = computed(() => num1.get() + num2.get())
export const isPositive = computed(() => sum.get() > 0)

export const setNum1 = eventListener(({ event }) => {
  num1.set(Number((event.target as HTMLInputElement).value))
})

export const setNum2 = eventListener(({ event }) => {
  num2.set(Number((event.target as HTMLInputElement).value))
})

// Non-state export — must be filtered out by the compile engine
export const HELPER = 'not a state export'

// Export with __kind but not a valid state kind — exercises the STATE_KINDS.has filter
export const NOT_A_STATE_KIND = { __kind: 'other' as const }


---

# src/compile/__fixtures__/nested/login.state.ts
// src/compile/__fixtures__/nested/login.state.ts

import { signal, eventListener } from '../state.ts'

export const email = signal('')
export const password = signal('')

export const setEmail = eventListener((e: Event & { target: HTMLInputElement }) => {
  email.set(e.target.value)
})


---

# src/compile/__fixtures__/state.ts
// src/compile/__fixtures__/state.ts
// Re-exports the FE primitives so fixture .state.ts files can import from a
// relative path — avoids needing @onewhoknows/state in node_modules for
// self-tests.

export { signal } from '../../fe/signal.ts'
export { computed } from '../../fe/computed.ts'
export { eventListener } from '../../fe/eventListener.ts'


---

# src/compile/compileAll.ts
// src/compile/compileAll.ts
//
// Full compile — walk srcDir for every *.state.ts, compile all files in one
// esbuild call, write all proxies, write the index barrel.
//
// For per-file recompiles during HMR, use compileIncremental.

import path from 'node:path'
import { writeIndex } from './writeIndex.ts'
import { compileStateFiles } from './compileStateFiles.ts'
import { writeCompiledState } from './writeCompiledState.ts'
import { DEFAULT_EXCLUDE, walkForStateFiles } from './walkForStateFiles.ts'
import type { CompileAllOptions, CompileAllResult } from '../types.ts'

export async function compileAll(options: CompileAllOptions): Promise<CompileAllResult> {
  const srcDirAbs = path.resolve(options.srcDir)
  const outDirAbs = path.resolve(options.outDir)
  const excludeDirs = new Set([...DEFAULT_EXCLUDE, ...(options.exclude ?? [])])

  const stateFiles = walkForStateFiles(srcDirAbs, excludeDirs, outDirAbs)

  const compiled = await compileStateFiles(stateFiles)

  for (const c of compiled) {
    writeCompiledState(c, { outDir: outDirAbs, srcDir: srcDirAbs })
  }

  const { path: indexPath } = writeIndex(compiled, {
    outDir: outDirAbs,
    srcDir: srcDirAbs,
  })

  return { files: compiled, indexPath }
}


---

# src/compile/compileIncremental.ts
// src/compile/compileIncremental.ts
//
// Incremental compile for HMR — recompiles a single changed (or added) file
// or deletes the proxy for a removed file, then rebuilds the index from a
// fresh walk. The walk itself doesn't invoke esbuild, so the expensive step
// is O(1) per change instead of O(N) for a full compileAll.

import fs from 'node:fs'
import path from 'node:path'
import { compileStateFile } from './compileStateFile.ts'
import { writeCompiledState } from './writeCompiledState.ts'
import { writeIndex } from './writeIndex.ts'
import { DEFAULT_EXCLUDE, walkForStateFiles } from './walkForStateFiles.ts'
import type { CompileAllOptions, CompiledStateFile } from '../types.ts'

export async function compileIncremental(
  filePath: string,
  options: CompileAllOptions,
): Promise<void> {
  const srcDirAbs = path.resolve(options.srcDir)
  const outDirAbs = path.resolve(options.outDir)
  const excludeDirs = new Set([...DEFAULT_EXCLUDE, ...(options.exclude ?? [])])
  const absPath = path.resolve(filePath)

  if (fs.existsSync(absPath)) {
    // File exists — compile just this one
    const compiled = await compileStateFile(absPath)
    writeCompiledState(compiled, { outDir: outDirAbs, srcDir: srcDirAbs })
  } else {
    // File removed — delete its proxy
    const relFromSrc = path.relative(srcDirAbs, absPath)
    const base = relFromSrc.replace(/\.state\.ts$/, '')
    fs.rmSync(path.join(outDirAbs, `${base}.js`), { force: true })
    fs.rmSync(path.join(outDirAbs, `${base}.d.ts`), { force: true })
  }

  // Re-write the index from a fresh walk (cheap — no esbuild)
  const stateFiles = walkForStateFiles(srcDirAbs, excludeDirs, outDirAbs)
  const compiledForIndex: CompiledStateFile[] = stateFiles.map((f) => ({
    filePath: f,
    fileBase: path.basename(f, '.state.ts'),
    keys: [],
  }))

  writeIndex(compiledForIndex, { outDir: outDirAbs, srcDir: srcDirAbs })
}


---

# src/compile/compileStateFile.ts
// src/compile/compileStateFile.ts

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
import { extractKeys } from './extractKeys.ts'
import type { CompiledStateFile } from '../types.ts'
import { validateFileBase } from './validateFileBase.ts'

export async function compileStateFile(filePath: string): Promise<CompiledStateFile> {
  const abs = path.resolve(filePath)
  
  const fileBase = path.basename(abs, '.state.ts')

  validateFileBase(fileBase, abs)

  const result = await build({
    entryPoints: [abs],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
    metafile: false,
  })

  const outputFile = result.outputFiles?.[0]
  if (!outputFile) throw new Error(`[state] esbuild produced no output for ${abs}`)

  const tmpPath = path.join(
    os.tmpdir(),
    `onewhoknows-state-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.mjs`,
  )
  fs.writeFileSync(tmpPath, outputFile.text)

  try {
    const mod = await import(pathToFileURL(tmpPath).href)
    const keys = extractKeys(mod)
    return { filePath: abs, fileBase, keys }
  } finally {
    fs.rmSync(tmpPath, { force: true })
  }
}


---

# src/compile/compileStateFiles.ts
// src/compile/compileStateFiles.ts
//
// Compile ALL .state.ts files in ONE esbuild call using stdin. esbuild bundles
// a synthetic entry that imports every file and re-exports each namespace,
// producing one temp output. We import it once, read each namespace, and
// return per-file keys. ~10x faster than N separate esbuild calls for N files.

import { build } from 'esbuild'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { extractKeys } from './extractKeys.ts'
import { validateFileBase } from './validateFileBase.ts'
import type { CompiledStateFile } from '../types.ts'

export async function compileStateFiles(filePaths: string[]): Promise<CompiledStateFile[]> {
  if (filePaths.length === 0) return []

  const absPaths = filePaths.map((p) => path.resolve(p))

  for (const absPath of absPaths) {
    validateFileBase(path.basename(absPath, '.state.ts'), absPath)
  }

  const stdinContent = absPaths
    .map((p, i) => `import * as m${i} from ${JSON.stringify(p)}; export { m${i} }`)
    .join('\n')

  const tmpPath = path.join(
    os.tmpdir(),
    `state-compile-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.mjs`,
  )

  try {
    await build({
      stdin: {
        contents: stdinContent,
        resolveDir: process.cwd(),
        loader: 'js',
      },
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile: tmpPath,
      logLevel: 'silent',
    })

    const mod = await import(pathToFileURL(tmpPath).href)

    const results: CompiledStateFile[] = []
    for (let i = 0; i < absPaths.length; i++) {
      const absPath = absPaths[i]!
      const ns = mod[`m${i}`] as Record<string, unknown>
      const fileBase = path.basename(absPath, '.state.ts')
      const keys = extractKeys(ns)
      results.push({ filePath: absPath, fileBase, keys })
    }
    return results
  } finally {
    fs.rmSync(tmpPath, { force: true })
  }
}


---

# src/compile/extractKeys.ts
// src/compile/extractKeys.ts

import { isStateValue } from '../fe/isStateValue.ts'
import type { StateKey, StateKind } from '../types.ts'

const STATE_KINDS: ReadonlySet<string> = new Set(['signal', 'computed', 'action'])

export function extractKeys(mod: Record<string, unknown>): StateKey[] {
  const keys: StateKey[] = []

  for (const [key, val] of Object.entries(mod)) {
    if (isStateValue(val) && '__kind' in val) {
      const kind = (val as { __kind: unknown }).__kind
      if (typeof kind === 'string' && STATE_KINDS.has(kind)) {
        keys.push({ key, kind: kind as StateKind })
      }
    }
  }

  return keys
}


---

# src/compile/index.ts
// src/compile/index.ts

export { compileAll } from './compileAll.ts'
export { compileIncremental } from './compileIncremental.ts'
export { compileStateFile } from './compileStateFile.ts'
export { compileStateFiles } from './compileStateFiles.ts'
export { writeCompiledState } from './writeCompiledState.ts'
export { writeIndex } from './writeIndex.ts'

export type {
  CompileAllOptions,
  CompileAllResult,
  CompiledStateFile,
  StateKey,
  StateKind,
} from '../types.ts'


---

# src/compile/validateFileBase.ts
// src/compile/validateFileBase.ts

export function validateFileBase(fileBase: string, absPath: string): void {
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fileBase)) {
    throw new Error(
      `[state] invalid fileBase "${fileBase}" (from ${absPath}) — must be a valid ` +
      `JavaScript identifier (letters, digits, _, $; cannot start with a digit; ` +
      `no dots or hyphens). Rename the file to e.g. "${fileBase.replace(/[^A-Za-z0-9_$]/g, '')}.state.ts".`,
    )
  }
}


---

# src/compile/walkForStateFiles.ts
// src/compile/walkForStateFiles.ts
//
// Recursive directory walk for *.state.ts files. Shared by compileAll (full
// walk) and compileIncremental (index rebuild walk). Skips directories by name
// (exclude set) and the outDir itself (in case it lives under srcDir).
//
// Results are sorted for determinism — same input, same output regardless of
// filesystem iteration order.

import fs from 'node:fs'
import path from 'node:path'

export const DEFAULT_EXCLUDE = ['node_modules']

export function walkForStateFiles(
  dir: string,
  excludeDirs: ReadonlySet<string>,
  outDirAbs: string,
): string[] {
  const results: string[] = []

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      if (excludeDirs.has(entry.name)) continue
      if (path.resolve(full) === outDirAbs) continue
      results.push(...walkForStateFiles(full, excludeDirs, outDirAbs))
    } else if (entry.isFile() && entry.name.endsWith('.state.ts')) {
      results.push(full)
    }
  }

  return results.sort()
}


---

# src/compile/writeCompiledState.ts
// src/compile/writeCompiledState.ts

import fs from 'node:fs'
import path from 'node:path'
import type { CompiledStateFile } from '../types.ts'

export type WriteCompiledStateOptions = {
  outDir: string
  srcDir: string
}

export function writeCompiledState(
  compiled: CompiledStateFile,
  options: WriteCompiledStateOptions,
): { jsPath: string; dtsPath: string } {
  const srcDirAbs = path.resolve(options.srcDir)
  const outDirAbs = path.resolve(options.outDir)

  const relFromSrc = path.relative(srcDirAbs, compiled.filePath)
  const base = relFromSrc.replace(/\.state\.ts$/, '')
  const jsPathAbs = path.join(outDirAbs, `${base}.js`)
  const dtsPathAbs = path.join(outDirAbs, `${base}.d.ts`)

  const relImport = path
    .relative(path.dirname(jsPathAbs), compiled.filePath)
    .replace(/\\/g, '/')

  // ─── Runtime (.js) ───────────────────────────────────────────────
  const rawImports = compiled.keys.map(({ key }) => key).join(', ')

  const jsLines: string[] = []
  jsLines.push(`// Auto-generated by @onewhoknows/state — do not edit`)
  jsLines.push(`// Source: ${relImport}`)
  jsLines.push(`import { ${rawImports} } from ${JSON.stringify(relImport)}`)
  jsLines.push(`import { register, transferSignals, rewireChangeListeners, unregister } from '@onewhoknows/state/fe'`)
  jsLines.push(``)
  jsLines.push(`export const ${compiled.fileBase} = {`)
  for (const { key } of compiled.keys) {
    const id = `${compiled.fileBase}.${key}`
    jsLines.push(`  ${key}: Object.assign(${key}, { __id: ${JSON.stringify(id)} }),`)
  }
  jsLines.push(`}`)
  jsLines.push(``)
  jsLines.push(`register(${compiled.fileBase})`)
  jsLines.push(``)
  jsLines.push(`if (import.meta.hot) {`)
  jsLines.push(`  import.meta.hot.dispose(() => {`)
  for (const { key } of compiled.keys) {
    jsLines.push(`    unregister(${JSON.stringify(`${compiled.fileBase}.${key}`)})`)
  }
  jsLines.push(`  })`)
  jsLines.push(`  import.meta.hot.accept((newModule) => {`)
  jsLines.push(`    if (newModule && newModule.${compiled.fileBase}) {`)
  jsLines.push(`      transferSignals(${compiled.fileBase}, newModule.${compiled.fileBase} as typeof ${compiled.fileBase})`)
  jsLines.push(`      register(newModule.${compiled.fileBase} as typeof ${compiled.fileBase})`)
  jsLines.push(`      rewireChangeListeners()`)
  jsLines.push(`    }`)
  jsLines.push(`  })`)
  jsLines.push(`}`)
  jsLines.push(``)

  // ─── Types (.d.ts) ───────────────────────────────────────────────
  const dtsImports = compiled.keys.map(({ key }) => `${key} as _${key}`).join(', ')

  const dtsLines: string[] = []
  dtsLines.push(`// Auto-generated by @onewhoknows/state — do not edit`)
  dtsLines.push(`// Source: ${relImport}`)
  dtsLines.push(`import type { ${dtsImports} } from ${JSON.stringify(relImport)}`)
  dtsLines.push(``)
  dtsLines.push(`export declare const ${compiled.fileBase}: {`)
  for (const { key } of compiled.keys) {
    const id = `${compiled.fileBase}.${key}`
    dtsLines.push(`  /** @see {@link _${key}} */`)
    dtsLines.push(`  ${key}: typeof _${key} & { readonly __id: ${JSON.stringify(id)} }`)
  }
  dtsLines.push(`}`)
  dtsLines.push(``)

  const jsContent = jsLines.join('\n')
  const dtsContent = dtsLines.join('\n')

  fs.mkdirSync(path.dirname(jsPathAbs), { recursive: true })
  fs.writeFileSync(jsPathAbs, jsContent, 'utf8')
  fs.writeFileSync(dtsPathAbs, dtsContent, 'utf8')

  return { jsPath: jsPathAbs, dtsPath: dtsPathAbs }
}


---

# src/compile/writeIndex.ts
// src/compile/writeIndex.ts

import fs from 'node:fs'
import path from 'node:path'
import type { CompiledStateFile } from '../types.ts'

export type WriteIndexOptions = {
  outDir: string
  srcDir: string
}

export function writeIndex(
  compiled: CompiledStateFile[],
  options: WriteIndexOptions,
): { path: string; content: string } {
  const outDirAbs = path.resolve(options.outDir)
  const srcDirAbs = path.resolve(options.srcDir)
  const indexPath = path.join(outDirAbs, 'index.ts')

  const seen = new Map<string, string>()
  for (const file of compiled) {
    const existing = seen.get(file.fileBase)
    if (existing) {
      throw new Error(
        `[state] duplicate fileBase "${file.fileBase}" — both ${existing} and ${file.filePath} ` +
        `want to export \`${file.fileBase}\`. Rename one of the .state.ts files.`,
      )
    }
    seen.set(file.fileBase, file.filePath)
  }

  const lines: string[] = []
  lines.push(`// Auto-generated by @onewhoknows/state — do not edit`)
  lines.push(`// Sources:`)

  for (const file of compiled) {
    const relSource = path.relative(outDirAbs, file.filePath).replace(/\\/g, '/')
    lines.push(`//   ${relSource} → ${file.fileBase}`)
  }

  lines.push(``)

  for (const file of compiled) {
    const relFromSrc = path.relative(srcDirAbs, file.filePath)
    const relProxy = relFromSrc.replace(/\.state\.ts$/, '.js').replace(/\\/g, '/')
    lines.push(`export { ${file.fileBase} } from ${JSON.stringify(`./${relProxy}`)}`)
  }

  lines.push(``)

  const content = lines.join('\n')
  fs.mkdirSync(outDirAbs, { recursive: true })
  fs.writeFileSync(indexPath, content, 'utf8')

  return { path: indexPath, content }
}


---

# src/docs/hmr.md
## HMR & `mountListener`

`mountListener` callbacks run once when their element is wired — the right
place for **document-level click delegation** and **window-level events**
(`resize`, `scroll` on window, `visibilitychange`). They run at wire time,
not on every state change.

### What happens on HMR

When `.state.ts` changes via HMR, the compiled proxy re-executes but
`wireElement` does **not** re-run — the DOM element already has
`data-state-wired`. So the mount listener does **not** re-fire in the normal
HMR path. Existing listeners keep working.

### When re-attachment can happen

If you call `runOnPageLoad()` more than once in the same document — for
example after replacing a container's `innerHTML` — the mount listener runs
again. Any `addEventListener` in it would attach a **second** listener.

### The guard pattern

Guard attachment with a module-level flag:

```typescript
let started = false

export const install = mountListener(({ doc }) => {
  if (started) return
  started = true
  doc.addEventListener('click', handleGlobalClick)
})


---

# src/fe/arr/arr.ts
// src/fe/arr/arr.ts
//
// Mutable array signal with delta protocol. O(1) push/pop/updateAt.
// Each method lives in its own module — this file is the orchestrator.

import { flushScheduler } from '../scheduler.ts'
import { readPersist } from '../persist/readPersist.ts'
import { writePersist } from '../persist/writePersist.ts'
import { createPersist } from '../persist/createPersist.ts'
import { registerPersistKey } from '../persist/registerPersistKey.ts'
import type { ArraySignal, ArrayDelta, Signal, SignalOptions, ArrState } from '../../types.ts'
import { get } from './get.ts'
import { at } from './at.ts'
import { find } from './find.ts'
import { findIndex } from './findIndex.ts'
import { length } from './length.ts'
import { push } from './push.ts'
import { pop } from './pop.ts'
import { updateAt } from './updateAt.ts'
import { unshift } from './unshift.ts'
import { shift } from './shift.ts'
import { insertAt } from './insertAt.ts'
import { removeAt } from './removeAt.ts'
import { removeWhere } from './removeWhere.ts'
import { upsert } from './upsert.ts'
import { move } from './move.ts'
import { set } from './set.ts'
import { subscribe } from './subscribe.ts'
import { subscribeDelta } from './subscribeDelta.ts'
import { untrack } from './untrack.ts'
import { attachSubscribers } from '../subscribers/attachSubscribers.ts'
import { attachDeltaSubscribers } from '../subscribers/attachDeltaSubscribers.ts'


export function arr<T>(initial: T[], options?: SignalOptions): ArraySignal<T> {
  const items: T[] = [...initial]
  const listSubscribers = new Set<(list: readonly T[]) => void>()
  const deltaSubscribers = new Set<(delta: ArrayDelta<T>) => void>()

  const persist = options ? createPersist(options) : undefined
  if (persist) {
    const stored = readPersist(persist)
    if (Array.isArray(stored)) {
      items.length = 0
      items.push(...(stored as T[]))
    }
  }

  const persistWrite = persist
    ? () => writePersist(persist, items)
    : () => { }

  const emit = (delta: ArrayDelta<T>): void => {
    for (const sub of Array.from(deltaSubscribers)) sub(delta)
    for (const sub of Array.from(listSubscribers)) sub(items)
    flushScheduler()
  }

  const state: ArrState<T> = {
    items,
    listSubscribers,
    deltaSubscribers,
    persistWrite,
    emit,
    signalRef: { current: undefined },
  }

  const s: ArraySignal<T> = {
    __kind: 'array',
    get: get(state),
    at: at(state),
    find: find(state),
    findIndex: findIndex(state),
    length: length(state),
    push: push(state),
    pop: pop(state),
    updateAt: updateAt(state),
    unshift: unshift(state),
    shift: shift(state),
    insertAt: insertAt(state),
    removeAt: removeAt(state),
    removeWhere: removeWhere(state),
    upsert: upsert(state),
    move: move(state),
    set: set(state),
    subscribe: subscribe(state),
    subscribeDelta: subscribeDelta(state),
    untrack: untrack(state),
  }

  state.signalRef.current = s

  attachSubscribers(s as unknown as Signal<unknown>, listSubscribers as Set<(v: any) => void>)
  attachDeltaSubscribers(s, deltaSubscribers)
  if (persist) registerPersistKey(persist.key, s as unknown as Signal<unknown>, initial)

  return s
}


---

# src/fe/arr/at.ts
// src/fe/arr/at.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function at<T>(state: ArrState<T>): (index: number) => T | undefined {
  return (index: number): T | undefined => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items[index]
  }
}


---

# src/fe/arr/find.ts
// src/fe/arr/find.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function find<T>(state: ArrState<T>): (predicate: (item: T) => boolean) => T | undefined {
  return (predicate: (item: T) => boolean): T | undefined => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items.find(predicate)
  }
}


---

# src/fe/arr/findIndex.ts
// src/fe/arr/findIndex.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function findIndex<T>(state: ArrState<T>): (predicate: (item: T) => boolean) => number {
  return (predicate: (item: T) => boolean): number => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items.findIndex(predicate)
  }
}


---

# src/fe/arr/get.ts
// src/fe/arr/get.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function get<T>(state: ArrState<T>): () => readonly T[] {
  return (): readonly T[] => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items
  }
}


---

# src/fe/arr/insertAt.ts
// src/fe/arr/insertAt.ts

import type { ArrState } from '../../types.ts'

export function insertAt<T>(state: ArrState<T>): (index: number, item: T) => void {
  return (index: number, item: T): void => {
    if (index < 0 || index > state.items.length) return
    state.items.splice(index, 0, item)
    state.persistWrite()
    state.emit({ kind: 'add', index, item })
  }
}


---

# src/fe/arr/length.ts
// src/fe/arr/length.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function length<T>(state: ArrState<T>): () => number {
  return (): number => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items.length
  }
}


---

# src/fe/arr/move.ts
// src/fe/arr/move.ts

import type { ArrState } from '../../types.ts'

export function move<T>(state: ArrState<T>): (from: number, to: number) => void {
  return (from: number, to: number): void => {
    if (from < 0 || from >= state.items.length) return
    if (to < 0 || to >= state.items.length) return
    if (from === to) return
    const [item] = state.items.splice(from, 1)
    state.items.splice(to, 0, item!)
    state.persistWrite()
    state.emit({ kind: 'move', from, to })
  }
}


---

# src/fe/arr/pop.ts
// src/fe/arr/pop.ts

import type { ArrState } from '../../types.ts'

export function pop<T>(state: ArrState<T>): () => T | undefined {
  return (): T | undefined => {
    if (state.items.length === 0) return undefined
    const item = state.items.pop()!
    state.persistWrite()
    state.emit({ kind: 'remove', index: state.items.length })
    return item
  }
}


---

# src/fe/arr/push.ts
// src/fe/arr/push.ts

import type { ArrState } from '../../types.ts'

export function push<T>(state: ArrState<T>): (...items: T[]) => void {
  return (...newItems: T[]): void => {
    if (newItems.length === 0) return
    const baseIndex = state.items.length
    state.items.push(...newItems)
    state.persistWrite()
    for (let i = 0; i < newItems.length; i++) {
      state.emit({ kind: 'add', index: baseIndex + i, item: newItems[i]! })
    }
  }
}


---

# src/fe/arr/removeAt.ts
// src/fe/arr/removeAt.ts

import type { ArrState } from '../../types.ts'

export function removeAt<T>(state: ArrState<T>): (index: number) => void {
  return (index: number): void => {
    if (index < 0 || index >= state.items.length) return
    state.items.splice(index, 1)
    state.persistWrite()
    state.emit({ kind: 'remove', index })
  }
}


---

# src/fe/arr/removeWhere.ts
// src/fe/arr/removeWhere.ts

import type { ArrState } from '../../types.ts'

export function removeWhere<T>(state: ArrState<T>): (predicate: (item: T) => boolean) => void {
  return (predicate: (item: T) => boolean): void => {
    const toRemove: number[] = []
    for (let i = 0; i < state.items.length; i++) {
      if (predicate(state.items[i]!)) toRemove.push(i)
    }
    if (toRemove.length === 0) return
    for (let i = toRemove.length - 1; i >= 0; i--) {
      const idx = toRemove[i]!
      state.items.splice(idx, 1)
      state.persistWrite()
      state.emit({ kind: 'remove', index: idx })
    }
  }
}


---

# src/fe/arr/set.ts
// src/fe/arr/set.ts

import type { ArrState } from '../../types.ts'

export function set<T>(state: ArrState<T>): (list: T[]) => void {
  return (newList: T[]): void => {
    if (Object.is(newList, state.items)) return
    state.items.length = 0
    state.items.push(...newList)
    state.persistWrite()
    state.emit({ kind: 'set', list: [...state.items] })
  }
}


---

# src/fe/arr/shift.ts
// src/fe/arr/shift.ts

import type { ArrState } from '../../types.ts'

export function shift<T>(state: ArrState<T>): () => T | undefined {
  return (): T | undefined => {
    if (state.items.length === 0) return undefined
    const item = state.items.shift()!
    state.persistWrite()
    state.emit({ kind: 'remove', index: 0 })
    return item
  }
}


---

# src/fe/arr/subscribe.ts
// src/fe/arr/subscribe.ts

import type { ArrState } from '../../types.ts'

export function subscribe<T>(state: ArrState<T>): (fn: (list: readonly T[]) => void) => () => void {
  return (fn: (list: readonly T[]) => void): () => void => {
    state.listSubscribers.add(fn)
    fn(state.items)
    return () => { state.listSubscribers.delete(fn) }
  }
}


---

# src/fe/arr/subscribeDelta.ts
// src/fe/arr/subscribeDelta.ts

import type { ArrState, ArrayDelta } from '../../types.ts'

export function subscribeDelta<T>(state: ArrState<T>): (fn: (delta: ArrayDelta<T>) => void) => () => void {
  return (fn): () => void => {
    state.deltaSubscribers.add(fn)
    return () => { state.deltaSubscribers.delete(fn) }
  }
}


---

# src/fe/arr/unshift.ts
// src/fe/arr/unshift.ts

import type { ArrState } from '../../types.ts'

export function unshift<T>(state: ArrState<T>): (...items: T[]) => void {
  return (...newItems: T[]): void => {
    if (newItems.length === 0) return
    state.items.unshift(...newItems)
    state.persistWrite()
    for (let i = 0; i < newItems.length; i++) {
      state.emit({ kind: 'add', index: i, item: newItems[i]! })
    }
  }
}


---

# src/fe/arr/untrack.ts
// src/fe/arr/untrack.ts

import type { ArrState } from '../../types.ts'

export function untrack<T>(state: ArrState<T>): () => readonly T[] {
  return (): readonly T[] => state.items
}


---

# src/fe/arr/updateAt.ts
// src/fe/arr/updateAt.ts

import type { ArrState } from '../../types.ts'

export function updateAt<T>(state: ArrState<T>): (index: number, fn: (current: T) => T) => void {
  return (index: number, fn: (current: T) => T): void => {
    if (index < 0 || index >= state.items.length) return
    const current = state.items[index]!
    const next = fn(current)
    if (Object.is(next, current)) return
    state.items[index] = next
    state.persistWrite()
    state.emit({ kind: 'update', index, item: next })
  }
}


---

# src/fe/arr/upsert.ts
// src/fe/arr/upsert.ts

import type { ArrState } from '../../types.ts'

export function upsert<T>(state: ArrState<T>): (keyFn: (item: T) => string | number, item: T) => void {
  return (keyFn: (item: T) => string | number, item: T): void => {
    const itemKey = keyFn(item)
    for (let i = 0; i < state.items.length; i++) {
      if (keyFn(state.items[i]!) === itemKey) {
        if (Object.is(state.items[i], item)) return
        state.items[i] = item
        state.persistWrite()
        state.emit({ kind: 'update', index: i, item })
        return
      }
    }
    const index = state.items.length
    state.items.push(item)
    state.persistWrite()
    state.emit({ kind: 'add', index, item })
  }
}


---

# src/fe/batch.ts
// src/fe/batch.ts
//
// Coalesce signal notifications. Signals set inside batch(fn) don't notify
// subscribers until fn returns — then all affected signals notify once,
// in set order, followed by one scheduler pass for computeds.
//
// Flush uses Set-swap instead of Array.from — same snapshot semantics
// (deferred signals during flush go to the next batch) without per-iteration
// array allocation. For a 1000-signal batch that's 1000 allocations saved.

import { flushScheduler } from './scheduler.ts'
import type { Signal } from '../types.ts'
import { getSubscribers } from './subscribers/getSubscribers.ts'

let batchDepth = 0
let flushing = false
let pendingSignals = new Set<Signal<any>>()

export function shouldDefer(): boolean {
  return batchDepth > 0 || flushing
}

export function deferNotify(sig: Signal<any>): void {
  pendingSignals.add(sig)
}

export function batch<T>(fn: () => T): T {
  batchDepth++
  try {
    return fn()
  } finally {
    batchDepth--
    if (batchDepth === 0 && pendingSignals.size > 0) {
      flush()
    }
  }
}

export function resetBatch(): void {
  batchDepth = 0
  flushing = false
  pendingSignals.clear()
}

function flush(): void {
  if (flushing) return
  flushing = true
  try {
    while (pendingSignals.size > 0) {
      // Swap the Set — currentBatch is a snapshot we can iterate safely
      // (no mutations to it), while new deferNotify calls go to the fresh
      // pendingSignals (picked up in the next while iteration). Same
      // snapshot semantics as Array.from, without the array allocation.
      const currentBatch = pendingSignals
      pendingSignals = new Set()
      for (const sig of currentBatch) {
        const value = sig.get()
        for (const sub of Array.from(getSubscribers(sig))) {
          sub(value)
        }
      }
      flushScheduler()
    }
  } finally {
    flushing = false
  }
}


---

# src/fe/changeListener.ts
// src/fe/changeListener.ts

import { withTracking } from './tracking.ts'
import { makeDomContext } from './makeDomContext.ts'
import type {
  Action,
  ChangeContext,
  ChangeListenerSpec,
  ResolveSpecEl,
  Source,
  ResolveSpecBeArgs,
  ResolveSpecFeEachItem,
} from '../types.ts'

export function changeListener<S extends ChangeListenerSpec = {}>(
  fn: (ctx: ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>) => void,
): Action<[ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void> {
  let isSetup = false

  const wrapped = (
    ctx: ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>,
  ): (() => void)[] => {
    if (isSetup) {
      fn(ctx)
      return []
    }
    isSetup = true

    const tracked = new Set<Source>()
    withTracking(() => fn(ctx), tracked)

    const unsubs: (() => void)[] = []
    for (const dep of tracked) {
      let isInitial = true
      const unsub = dep.subscribe(() => {
        if (isInitial) { isInitial = false; return }
        const domCtx = makeDomContext(ctx.el)
        fn({
          ...domCtx,
          feEachItem: ctx.feEachItem,
          beArgs: ctx.beArgs,
          el: ctx.el,
          __isChangeContext: true,
        } as ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>)
      })
      unsubs.push(unsub)
    }
    return unsubs
  }

  return Object.assign(wrapped, { __kind: 'action' as const }) as Action<
    [ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>],
    void
  >
}


---

# src/fe/computed.ts
// src/fe/computed.ts
//
// Computed value with cached dependencies.
//
// Two disposal mechanisms work together:
//
//   1. Ref-counting — when the last external subscriber unsubscribes, the
//      computed unsubscribes from all its deps. Cascading: if a dep was
//      another computed with no other subscribers, it also disposes.
//      Guarded by `subscribers.size === 0` — a computed with .get()-only
//      access (no .subscribe call ever) never triggers this path.
//
//   2. WeakRef — the dep subscription callback holds a WeakRef to the
//      computed. When a computed is dropped (e.g. .get()-only use where
//      no subscriber ever existed), GC can collect it and the callback
//      self-unsubscribes on next fire. Covers the ref-counting blind spot
//      (never-subscribed computeds retain a strong ref to themselves via
//      the dep callback otherwise).

import { track, withTracking } from './tracking.ts'
import { makeDomContext } from './makeDomContext.ts'
import { scheduleRecompute, type ComputedInternal } from './scheduler.ts'
import type { Computed, Source, DomContext } from '../types.ts'
import { attachSubscribers } from './subscribers/attachSubscribers.ts'

export function computed<T>(fn: (ctx: DomContext) => T): Computed<T> {
  let value!: T
  let cached = false
  let depth = 1
  const deps: Source[] = []
  const depUnsubs: Array<() => void> = []
  const subscribers = new Set<(v: T) => void>()
  let cRef: WeakRef<Computed<T>> | null = null

  const disposeDeps = (): void => {
    for (const unsub of depUnsubs) unsub()
    depUnsubs.length = 0
    deps.length = 0
    cached = false
  }

  const recompute = (): void => {
    if (cached) return
    const tracked = new Set<Source>()
    const ctx = makeDomContext()
    value = withTracking(() => fn(ctx), tracked)

    if (deps.length === 0) {
      let maxDepDepth = 0
      for (const dep of tracked) {
        const depDepth = dep.__kind === 'signal' || dep.__kind === 'array'
          ? 0
          : ((dep as unknown as ComputedInternal)._depth)
        if (depDepth > maxDepDepth) maxDepDepth = depDepth
      }

      depth = maxDepDepth + 1
      const derefed = cRef?.deref()
      if (derefed) (derefed as any)._depth = depth

      for (const dep of tracked) {
        deps.push(dep)
        let isInitial = true
        let unsubSelf: (() => void) | null = null
        const cb = (): void => {
          if (isInitial) {
            isInitial = false
            return
          }
          const c = cRef?.deref()
          if (!c) {
            unsubSelf?.()
            return
          }
          scheduleRecompute(c as unknown as ComputedInternal)
        }
        unsubSelf = dep.subscribe(cb)
        depUnsubs.push(unsubSelf)
      }
    }
    cached = true
  }

  const c: Computed<T> = {
    __kind: 'computed',
    get: () => {
      recompute()
      track(c)
      return value
    },
    subscribe: (fn) => {
      subscribers.add(fn)
      fn(c.get())
      return () => {
        subscribers.delete(fn)
        if (subscribers.size === 0) {
          disposeDeps()
        }
      }
    },
    untrack: () => {
      recompute()
      return value
    },
  }

  Object.assign(c, {
    _depth: depth,
    _peekValue: () => value,
    _forceRecompute: () => {
      cached = false
      recompute()
    },
  })

  cRef = new WeakRef(c)

  attachSubscribers(c, subscribers as Set<(v: any) => void>)
  return c
}


---

# src/fe/createSignals.ts
// src/fe/createSignals.ts
//
// Factory helper for creating fresh sets of signals. Addresses the
// module-level state problem: instead of `export const count = signal(0)`
// (shared across all tests and requests), export a factory:
//
//   // counter.state.ts
//   export const createCounter = () => createSignals(() => {
//     const count = signal(0)
//     const doubled = computed(() => count.get() * 2)
//     return { count, doubled }
//   })
//
//   // counter.state.test.ts
//   const { count, doubled } = createCounter()  // fresh per test
//
// Optional `id` namespace: if provided, every signal/computed/action in the
// result gets an auto-assigned `__id` of `${id}.${key}` and is registered in
// the global registry — making the fresh set usable with `wireElement`,
// `lookup`, the compiled proxy, etc. Without `id`, the signals are private
// to the caller (for tests / services).
//
// `dispose()` clears subscribers on all signals/computeds — call in
// `afterEach` when the signals are subscribed to something long-lived.

import { register } from '../runtime/registry.ts'
import type { CreateSignalsOptions, Source } from '../types.ts'
import { getSubscribers } from './subscribers/getSubscribers.ts'


export function createSignals<T extends Record<string, unknown>>(
  factory: () => T,
  options?: CreateSignalsOptions,
): T & { dispose: () => void } {
  const result = factory()

  if (options?.id) {
    const prefix = options.id
    for (const [key, val] of Object.entries(result)) {
      if (val && (typeof val === 'object' || typeof val === 'function') && '__kind' in val) {
        Object.assign(val, { __id: `${prefix}.${key}` })
      }
    }
    register(result as Record<string, never>)
  }

  return {
    ...result,
    dispose: () => {
      for (const val of Object.values(result)) {
        if (val && (typeof val === 'object' || typeof val === 'function') && '__kind' in val) {
          const kind = (val as { __kind: unknown }).__kind
          if (kind === 'signal' || kind === 'computed') {
            const subs = getSubscribers(val as Source) as unknown as Set<unknown>
            subs.clear()
          }
        }
      }
    },
  }
}


---

# src/fe/eventListener.ts
// src/fe/eventListener.ts

import type {
  Action,
  EventContext,
  EventListenerSpec,
  ResolveSpecEl,
  ResolveSpecFeEachItem,
  ResolveSpecBeArgs,
} from '../types.ts'


export function eventListener<S extends EventListenerSpec = {}>(
  fn: (ctx: EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>) => void,
): Action<[EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<
    [EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>],
    void
  >
}


---

# src/fe/helpers/assign.ts
// src/fe/helpers/assign.ts
//
// Shallow-merge a partial into an object signal. If no property in `partial`
// actually differs from the current value, the signal is not notified.

import type { Signal } from '../../types.ts'

export function assign<T extends object>(
  sig: Signal<T>,
  partial: Partial<T>,
): void {
  sig.update(({ value }) => {
    let changed = false
    for (const [key, val] of Object.entries(partial)) {
      if (!Object.is((value as Record<string, unknown>)[key], val)) {
        changed = true
        break
      }
    }
    if (!changed) return value
    return { ...value, ...partial } as T
  })
}


---

# src/fe/helpers/move.ts
// src/fe/helpers/move.ts
//
// Move the first item matching `predicate` to a new position.
//
// Target — discriminated union on the props object:
//   { direction: 'up' }   — one position toward index 0
//   { direction: 'down' } — one position toward end
//   { to: N }             — absolute position (0-based). Negative counts from
//                           end (-1 = last). Out-of-bounds → no-op.
//
// Uses splice semantics — everything shifts to make room. Moving item from
// index 1 to index 3 in [a, b, c, d, e] gives [a, c, d, b, e] (b at index 3).
// This is what reorder UIs expect (e.g. "move to top" shifts everything down).
//
// Predicate is index-aware — same signature as Array.prototype.findIndex:
//   move(list, (item) => item.id === 'x', { direction: 'up' })  — find by field
//   move(list, (_, i) => i === 3, { to: 0 })                    — move by index
//
// No-op cases (subscribers not notified):
//   - predicate matches nothing
//   - direction: 'up' at index 0
//   - direction: 'down' at last index
//   - to: N where N === current index
//   - to: N where N is out of bounds (after negative adjustment)

import type { MoveTarget, Signal } from '../../types.ts'

export function move<T>(
  list: Signal<T[]>,
  predicate: (item: T, index: number) => boolean,
  target: MoveTarget,
): void {
  list.update(({ value }) => {
    const idx = value.findIndex(predicate)
    if (idx === -1) return value

    let targetIdx: number

    if ('direction' in target) {
      if (target.direction === 'up') {
        targetIdx = idx - 1
        if (targetIdx < 0) return value
      } else {
        targetIdx = idx + 1
        if (targetIdx >= value.length) return value
      }
    } else {
      targetIdx = target.to
      if (targetIdx < 0) targetIdx = value.length + targetIdx
      if (targetIdx < 0 || targetIdx >= value.length) return value
      if (targetIdx === idx) return value
    }

    const next = [...value]
    const [item] = next.splice(idx, 1)
    next.splice(targetIdx, 0, item!)
    return next
  })
}


---

# src/fe/helpers/push.ts
// src/fe/helpers/push.ts

import type { Signal } from '../../types.ts'

export function push<T>(list: Signal<T[]>, item: T): void {
  list.update(({ value }) => [...value, item])
}


---

# src/fe/helpers/removeAt.ts
// src/fe/helpers/removeAt.ts
//
// Remove the item at the given index. Out-of-bounds and negative indexes are
// silent no-ops — the signal is not notified.

import type { Signal } from '../../types.ts'

export function removeAt<T>(list: Signal<T[]>, index: number): void {
  list.update(({ value }) => {
    if (index < 0 || index >= value.length) return value
    return [...value.slice(0, index), ...value.slice(index + 1)]
  })
}


---

# src/fe/helpers/removeWhere.ts
// src/fe/helpers/removeWhere.ts
//
// Remove every item where the predicate returns true.
// If nothing matches, the signal is not notified (same array reference returned).

import type { Signal } from '../../types.ts'

export function removeWhere<T>(
  list: Signal<T[]>,
  predicate: (item: T) => boolean,
): void {
  list.update(({ value }) => {
    const next = value.filter((item) => !predicate(item))
    if (next.length === value.length) return value
    return next
  })
}


---

# src/fe/helpers/unshift.ts
// src/fe/helpers/unshift.ts

import type { Signal } from '../../types.ts'

export function unshift<T>(list: Signal<T[]>, item: T): void {
  list.update(({ value }) => [item, ...value])
}


---

# src/fe/helpers/updateAt.ts
// src/fe/helpers/updateAt.ts
//
// Update the item at the given index. `compute` receives the current item.
// Out-of-bounds, negative indexes, and no-op computes (Object.is equal) return
// the same array reference — no notification.

import type { Signal } from '../../types.ts'

export function updateAt<T>(
  list: Signal<T[]>,
  index: number,
  compute: (current: T) => T,
): void {
  list.update(({ value }) => {
    if (index < 0 || index >= value.length) return value
    const current = value[index] as T
    const next = compute(current)
    if (Object.is(next, current)) return value
    const copy = [...value]
    copy[index] = next
    return copy
  })
}


---

# src/fe/helpers/upsert.ts
// src/fe/helpers/upsert.ts

import type { Signal } from '../../types.ts'

export function upsert<T, K>(
  list: Signal<T[]>,
  keyFn: (item: T) => K,
  item: T,
): void {
  list.update(({ value }) => {
    const itemKey = keyFn(item)
    const idx = value.findIndex((existing) => keyFn(existing) === itemKey)
    if (idx === -1) return [...value, item]
    if (value[idx] === item) return value
    const next = [...value]
    next[idx] = item
    return next
  })
}


---

# src/fe/index.ts
// state/src/fe/index.ts

export { assign } from './helpers/assign.ts'
export { batch } from './batch.ts'
export { changeListener } from './changeListener.ts'
export { computed } from './computed.ts'
export { createSignals } from './createSignals.ts'
export { eventListener } from './eventListener.ts'
export { mountListener } from './mountListener.ts'
export { move } from './helpers/move.ts'
export { push } from './helpers/push.ts'
export { register } from '../runtime/registry.ts'
export { removeAt } from './helpers/removeAt.ts'
export { removeWhere } from './helpers/removeWhere.ts'
export { rewireChangeListeners } from '../runtime/rewireChangeListeners.ts'
export { runOnDemand } from '../runtime/runOnDemand.ts'
export { runOnPageLoad } from '../runtime/runOnPageLoad.ts'
export { signal } from './signal.ts'
export { transferSignals } from '../runtime/transferSignals.ts'
export { unregister } from '../runtime/registry.ts'
export { unshift } from './helpers/unshift.ts'
export { updateAt } from './helpers/updateAt.ts'
export { upsert } from './helpers/upsert.ts'
export type {
  Signal,
  Computed,
  Action,
  Source,
  EventWith,
  KnownEventName,
  EventFor,
  SignalOptions,
  DomContext,
  UpdateContext,
  EventContext,
  MountContext,
  ChangeContext,
  EventListenerSpec,
  MountListenerSpec,
  ChangeListenerSpec,
  ResolveSpecEl,
  ResolveSpecFeEachItem,
  ResolveSpecBeArgs,
  EachField,
  EachItemAccessor,
  CreateSignalsOptions,
  MoveTarget,
  MoveTargetDirection,
} from '../types.ts'


---

# src/fe/isStateValue.ts
// src/fe/isStateValue.ts
//
// True when `val` is a non-null object or function — the first gate before
// checking for `__kind` / `__id`. Signals are objects, actions are functions;
// both pass this check. Primitives and null are rejected.

export function isStateValue(val: unknown): val is object {
  return val !== null && (typeof val === 'object' || typeof val === 'function')
}


---

# src/fe/makeDomContext.ts
// src/fe/makeDomContext.ts
//
// Shared DomContext factory. `el` defaults to `document.documentElement` as a
// placeholder for contexts where no specific element is bound (computed,
// update). For onChange/mountListener, the caller passes the actual element.
//
// SSR-safe: returns `null`-fielded context when `document` doesn't exist.

import type { DomContext } from '../types.ts'

export function makeDomContext(el?: Element): DomContext {
  if (typeof document === 'undefined') {
    return {
      doc: null as unknown as Document,
      win: null as unknown as Window,
      html: null as unknown as HTMLElement,
      body: null as unknown as HTMLElement,
      el: null as unknown as Element,
    }
  }
  return {
    doc: document,
    win: window,
    html: document.documentElement,
    body: document.body ?? document.documentElement,
    el: el ?? document.documentElement,
  }
}


---

# src/fe/mountListener.ts
// src/fe/mountListener.ts
//
// Marks a function as a mount listener — wireOnMount builds the MountContext
// and calls the action with it. Spec-based generics (identical shape to
// eventListener).
//
// Spec-based generics:
//   mountListener<{ row: Calculation }>(({ row }) => ...)
//   mountListener<{ row: Calculation; args: [string] }>(({ row, args }) => ...)
//   mountListener<{ el: HTMLButtonElement }>(({ el }) => ...)
//   mountListener((ctx) => ...)

import type {
  Action,
  EventContext,
  MountListenerSpec,
  ResolveSpecBeArgs,
  ResolveSpecFeEachItem,
  ResolveSpecEl,  
} from '../types.ts'

export function mountListener<S extends MountListenerSpec = {}>(
  fn: (ctx: EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>) => void,
): Action<[EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<[EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void>
}


---

# src/fe/persist/createPersist.ts
// src/fe/persist/createPersist.ts

import type { PersistOptions, PersistInfo } from '../../types.ts'

export function createPersist(config: PersistOptions): PersistInfo {
  if ('localStorage' in config) {
    return { type: 'localStorage', key: config.localStorage }
  }
  return { type: 'sessionStorage', key: config.sessionStorage }
}


---

# src/fe/persist/handleStorageEvent.ts
// src/fe/persist/handleStorageEvent.ts

import { signalsByKey } from './signalsByKey.ts'

export function handleStorageEvent(
  e: Pick<StorageEvent, 'key' | 'newValue' | 'storageArea'>,
): void {
  if (!e.key) return
  // Only sync localStorage — sessionStorage is per-tab (no cross-tab sync possible)
  if (e.storageArea !== localStorage) return

  const entries = signalsByKey.get(e.key)
  if (!entries) return

  if (e.newValue === null) {
    // Key was removed in another tab → reset signals to their initial value
    for (const { signal, initial } of entries) signal.set(initial)
    return
  }

  let parsed: unknown

  try {
    parsed = JSON.parse(e.newValue)
  } catch {
    return
  }

  for (const { signal } of entries) {
    signal.set(parsed)
  }
}


---

# src/fe/persist/handleVisibilityChange.ts
// src/fe/persist/handleVisibilityChange.ts

import { signalsByKey } from './signalsByKey.ts'
import { flushPersistWrites } from './writePersist.ts'

export function handleVisibilityChange(): void {
  // Flush pending debounced writes when the tab becomes hidden — the
  // browser may terminate the tab at any point after this fires.
  if (document.visibilityState === 'hidden') {
    flushPersistWrites()
    return
  }

  if (document.visibilityState !== 'visible') return

  // Re-sync from localStorage when the tab becomes visible (may have been
  // updated by another tab while we were hidden)
  for (const [key, entries] of signalsByKey) {
    const raw = localStorage.getItem(key)
    if (raw === null) {
      for (const { signal, initial } of entries) signal.set(initial)
      continue
    }
    try {
      const parsed = JSON.parse(raw)
      for (const { signal } of entries) signal.set(parsed)
    } catch { /* ignore */ }
  }
}


---

# src/fe/persist/readPersist.ts
// src/fe/persist/readPersist.ts

import type { PersistInfo } from '../../types.ts'

export function readPersist(info: PersistInfo): unknown {
  try {
    const storage = info.type === 'localStorage'
      ? globalThis.localStorage
      : globalThis.sessionStorage

    if (!storage) return undefined
    const raw = storage.getItem(info.key)

    if (raw === null) return undefined
    return JSON.parse(raw)
  } catch {
    return undefined
  }
}


---

# src/fe/persist/registerPersistKey.ts
// src/fe/persist/registerPersistKey.ts

import type { Signal } from '../../types.ts'
import { signalsByKey } from './signalsByKey.ts'

export function registerPersistKey(
  key: string,
  signal: Signal<unknown>,
  initial: unknown,
): void {
  let arr = signalsByKey.get(key)

  if (!arr) {
    arr = []
    signalsByKey.set(key, arr)
  }

  arr.push({ signal, initial })
}


---

# src/fe/persist/removePersistSignal.ts
// src/fe/persist/removePersistSignal.ts
//
// Remove a signal from the persist map. Called by `transferSignals` during
// HMR — the old signal's subscribers have been moved to the new signal and
// the old signal is no longer referenced elsewhere (registry replaced, DOM
// has only the id string, subscribers transferred). Without this cleanup
// the map would hold a strong reference to the old signal → memory leak
// proportional to HMR cycle count.
//
// Also deletes the key entirely when the last signal for that key is
// removed — keeps `signalsByKey` from accumulating empty arrays on HMR
// after a persist option is dropped.

import { signalsByKey } from './signalsByKey.ts'

export function removePersistSignal(sig: unknown): void {
  for (const [key, entries] of signalsByKey) {
    const idx = entries.findIndex((e) => e.signal === sig)
    if (idx !== -1) {
      entries.splice(idx, 1)
      if (entries.length === 0) signalsByKey.delete(key)
    }
  }
}


---

# src/fe/persist/signalsByKey.ts
// src/fe/persist/signalsByKey.ts
//
// Shared registry of persistent signals keyed by storage key. Populated by
// `registerPersistKey` (called by `signal()` when a `localStorage` /
// `sessionStorage` option is provided) and read by `handleStorageEvent` /
// `handleVisibilityChange` to know which signals to update on external
// storage changes, and by `removePersistSignal` for HMR cleanup.

import type { PersistEntry } from '../../types.ts'

export const signalsByKey = new Map<string, PersistEntry[]>()


---

# src/fe/persist/startStorageSync.ts
// src/fe/persist/startStorageSync.ts
//
// Attaches ONE `storage` listener and ONE `visibilitychange` listener to
// keep localStorage-backed signals in sync across tabs. Idempotent — the
// module-level `storageSyncStarted` flag ensures only one set of listeners
// per page regardless of how many times it's called.

import { handleStorageEvent } from './handleStorageEvent.ts'
import { handleVisibilityChange } from './handleVisibilityChange.ts'

let storageSyncStarted = false

export function startStorageSync(): void {
  if (storageSyncStarted) return
  storageSyncStarted = true

  if (typeof window === 'undefined') return

  window.addEventListener('storage', handleStorageEvent as (e: StorageEvent) => void)
  document.addEventListener('visibilitychange', handleVisibilityChange)
}

/**
 * Reset the internal "already started" flag — for testing only.
 * Does NOT detach existing listeners (DOM listeners aren't removable without
 * references). After reset, `startStorageSync()` will attach a fresh set on
 * top of any old ones. Old handlers read from `signalsByKey` which `testState()`
 * clears, so they're effectively no-ops in tests.
 */
export function resetStorageSync(): void {
  storageSyncStarted = false
}

---

# src/fe/persist/writePersist.ts
// src/fe/persist/writePersist.ts
//
// Debounced write to localStorage / sessionStorage.
//
// Leading-edge debounce:
//   - First write after idle → immediate (UI feels instant)
//   - Subsequent writes within 100ms → coalesced, written on timer expiry
//   - Any flush (visibilitychange, test cleanup) → committed immediately
//
// Why: synchronous localStorage.setItem is ~50-200µs per call. For a
// high-frequency persisted signal (slider at 60Hz), that's 3-12ms/sec on
// the main thread. Debounce reduces to ~10 writes/sec for that case.
//
// Existing tests still pass — single set = immediate write (leading edge).
// Tests that do rapid sets need to advance timers or call flush.

import type { PersistInfo } from '../../types.ts'

type PendingWrite = {
  info: PersistInfo
  value: unknown
  timeoutId: ReturnType<typeof setTimeout>
}

const pendingWrites = new Map<string, PendingWrite>()
const DEBOUNCE_MS = 100

function writeNow(info: PersistInfo, value: unknown): void {
  try {
    const storage = info.type === 'localStorage'
      ? globalThis.localStorage
      : globalThis.sessionStorage
    if (!storage) return
    storage.setItem(info.key, JSON.stringify(value))
  } catch {
    // quota exceeded, private mode, etc. — silently ignore
  }
}

export function writePersist(info: PersistInfo, value: unknown): void {
  const key = `${info.type}:${info.key}`
  const pending = pendingWrites.get(key)

  if (pending) {
    // Within the debounce window — coalesce, keep timer
    pending.value = value
    return
  }

  // Leading edge — write immediately, start debounce window
  writeNow(info, value)

  const timeoutId = setTimeout(() => {
    const latest = pendingWrites.get(key)
    pendingWrites.delete(key)
    if (!latest) return
    // Trailing edge — only write if a subsequent value replaced the leading one
    if (latest.value !== value) {
      writeNow(info, latest.value)
    }
  }, DEBOUNCE_MS)

  pendingWrites.set(key, { info, value, timeoutId })
}

/**
 * Commit any pending debounced writes immediately. Called from:
 *   - `visibilitychange` handler when the tab becomes hidden (navigation,
 *     tab close, backgrounding) — ensures writes flush before the tab is
 *     terminated
 *   - `testState()` — ensures no pending writes leak between tests
 */
export function flushPersistWrites(): void {
  for (const [key, pending] of Array.from(pendingWrites.entries())) {
    clearTimeout(pending.timeoutId)
    pendingWrites.delete(key)
    writeNow(pending.info, pending.value)
  }
}


---

# src/fe/scheduler.ts
// src/fe/scheduler.ts
//
// Topological propagation scheduler for computeds. Solves the diamond problem:
// when a signal fans out to multiple computeds that reconverge downstream,
// the downstream computed recomputes ONCE with all deps updated — not twice
// with intermediate stale values.
//
// Mechanism:
//   - Computed's dep callbacks call `scheduleRecompute(c)` instead of
//     recomputing + notifying inline.
//   - `scheduleRecompute` adds `c` to a pending set.
//   - `flushScheduler` drains the set in depth-sorted batches. Each batch:
//       1. Sort pending by _depth (ascending)
//       2. Recompute each (no notify)
//       3. Notify subscribers of those whose value actually changed
//   - Notifications may schedule more computeds (downstream) — those land
//     in pendingComputeds and are picked up by the next while-loop iteration.
//
// Depth: computed._depth = 1 + max(dep depths). Signals conceptually have
// depth 0. Every computed has depth ≥ 1.

import type { Source } from '../types.ts'
import { getSubscribers } from './subscribers/getSubscribers.ts'

export type ComputedInternal = {
  __kind: 'computed'
  _depth: number
  _peekValue(): any
  _forceRecompute(): void
}

const pendingComputeds = new Set<ComputedInternal>()
let isFlushing = false

export function scheduleRecompute(c: ComputedInternal): void {
  pendingComputeds.add(c)
}

export function flushScheduler(): void {
  if (isFlushing) return
  isFlushing = true
  try {
    while (pendingComputeds.size > 0) {
      const batch = Array.from(pendingComputeds)
      pendingComputeds.clear()

      batch.sort((a, b) => a._depth - b._depth)

      const oldValues = new Map<ComputedInternal, any>()
      for (const comp of batch) {
        oldValues.set(comp, comp._peekValue())
        comp._forceRecompute()
      }

      for (const comp of batch) {
        const oldVal = oldValues.get(comp)
        const newVal = comp._peekValue()
        if (!Object.is(oldVal, newVal)) {
          const subs = Array.from(getSubscribers(comp as unknown as Source))
          for (const sub of subs) {
            sub(newVal)
          }
        }
      }
    }
  } finally {
    isFlushing = false
  }
}

export function resetScheduler(): void {
  pendingComputeds.clear()
  isFlushing = false
}


---

# src/fe/signal.ts
// src/fe/signal.ts

import { track } from './tracking.ts'
import { flushScheduler } from './scheduler.ts'
import { shouldDefer, deferNotify } from './batch.ts'
import { makeDomContext } from './makeDomContext.ts'
import { readPersist } from './persist/readPersist.ts'
import { writePersist } from './persist/writePersist.ts'
import { createPersist } from './persist/createPersist.ts'
import { registerPersistKey } from './persist/registerPersistKey.ts'
import type { Signal, SignalOptions, UpdateContext } from '../types.ts'
import { attachSubscribers } from './subscribers/attachSubscribers.ts'


export function signal<T>(initial: T, options?: SignalOptions): Signal<T> {
  let value = initial
  const subscribers = new Set<(v: T) => void>()
  const persist = options ? createPersist(options) : undefined

  if (persist) {
    const stored = readPersist(persist)
    if (stored !== undefined) value = stored as T
  }

  const s: Signal<T> = {
    __kind: 'signal',

    get: () => { track(s); return value },

    set: (newValue) => {
      if (Object.is(newValue, value)) return
      value = newValue
      if (persist) writePersist(persist, value)
      if (shouldDefer()) {
        deferNotify(s)
      } else {
        for (const fn of Array.from(subscribers)) fn(value)
        flushScheduler()
      }
    },

    update: (fn) => {
      const ctx: UpdateContext<T> = { ...makeDomContext(), value, __isUpdateContext: true }
      s.set(fn(ctx))
    },

    subscribe: (fn) => {
      subscribers.add(fn)
      fn(value)
      return () => { subscribers.delete(fn) }
    },

    untrack: () => value,
  }

  attachSubscribers(s, subscribers as Set<(v: any) => void>)
  if (persist) {
    registerPersistKey(persist.key, s as Signal<unknown>, initial)
  }
  return s
}


---

# src/fe/subscribers/attachDeltaSubscribers.ts
// src/fe/subscribers/attachDeltaSubscribers.ts

import { DELTA_SUBSCRIBERS, type DeltaSub } from './deltaSubscribersMap.ts'
import type { ArraySignal } from '../../types.ts'

export function attachDeltaSubscribers<T>(
  arr: ArraySignal<T>,
  set: Set<DeltaSub<T>>,
): void {
  DELTA_SUBSCRIBERS.set(
    arr as unknown as ArraySignal<any>,
    set as unknown as Set<DeltaSub<any>>,
  )
}


---

# src/fe/subscribers/attachSubscribers.ts
// src/fe/subscribers/attachSubscribers.ts

import { SUBSCRIBERS, type Sub } from './subscribersMap.ts'
import type { Source } from '../../types.ts'

export function attachSubscribers(source: Source, set: Set<Sub>): void {
  SUBSCRIBERS.set(source, set)
}


---

# src/fe/subscribers/deltaSubscribersMap.ts
// src/fe/subscribers/deltaSubscribersMap.ts

import type { ArrayDelta, ArraySignal } from '../../types.ts'

export type DeltaSub<T> = (delta: ArrayDelta<T>) => void

export const DELTA_SUBSCRIBERS = new WeakMap<ArraySignal<any>, Set<DeltaSub<any>>>()
export const EMPTY_DELTA_SET: ReadonlySet<DeltaSub<any>> = new Set()


---

# src/fe/subscribers/getDeltaSubscribers.ts
// src/fe/subscribers/getDeltaSubscribers.ts

import { DELTA_SUBSCRIBERS, EMPTY_DELTA_SET, type DeltaSub } from './deltaSubscribersMap.ts'
import type { ArraySignal } from '../../types.ts'

export function getDeltaSubscribers<T>(arr: ArraySignal<T>): ReadonlySet<DeltaSub<T>> {
  return (DELTA_SUBSCRIBERS.get(arr as unknown as ArraySignal<any>) ?? EMPTY_DELTA_SET) as unknown as ReadonlySet<DeltaSub<T>>
}


---

# src/fe/subscribers/getSubscribers.ts
// src/fe/subscribers/getSubscribers.ts

import { SUBSCRIBERS, EMPTY_SET, type Sub } from './subscribersMap.ts'
import type { Source } from '../../types.ts'

export function getSubscribers(source: Source): ReadonlySet<Sub> {
  return SUBSCRIBERS.get(source) ?? EMPTY_SET
}


---

# src/fe/subscribers/subscribersMap.ts
// src/fe/subscribers/subscribersMap.ts

import type { Source } from '../../types.ts'

export type Sub = (v: any) => void

export const SUBSCRIBERS = new WeakMap<Source, Set<Sub>>()
export const EMPTY_SET: ReadonlySet<Sub> = new Set()


---

# src/fe/tracking.ts
// src/fe/tracking.ts
//
// The entire dependency-tracking mechanism lives here.
//
// When `currentTracker` is null (the 99.99% case — any read outside a
// computed's first evaluation) `track()` is a single null-check and a
// no-op. Signals pay **zero** tracking cost per read outside first eval.
//
// Only `computed`'s first evaluation sets `currentTracker` to a Set,
// runs the closure, and reads the Set afterward to discover its deps.

import type { Source } from '../types.ts'

let currentTracker: Set<Source> | null = null

/** Called by `Signal.get()` / `Computed.get()`. One null-check in the hot path. */
export function track(source: Source): void {
  if (currentTracker !== null) {
    currentTracker.add(source)
  }
}

/** Called by `computed`. Sets the active tracker, runs `fn`, restores. */
export function withTracking<T>(fn: () => T, tracker: Set<Source>): T {
  const prev = currentTracker
  currentTracker = tracker
  try {
    return fn()
  } finally {
    currentTracker = prev
  }
}


---

# src/runtime/eachState.ts
// src/runtime/eachState.ts
//
// Internal state for each() wrappers — stored in a WeakMap keyed by the
// wrapper element. Not part of the public API. Used by wireEach (the diff
// engine) and by wireText / wireSetAttribute / wireModel (to register field
// bindings when they see a `__each-item__:` prefixed id).

export type EachBinding = {
  field: string
  apply: (value: unknown) => void
}

export type EachState = {
  /** List signal id — looked up fresh via `lookup()` on every diff (HMR-safe) */
  listId: string
  /** Key field name (e.g. `'id'`) */
  keyField: string
  /** Template element for cloning new rows */
  template: HTMLTemplateElement | null
  /** keyValue → top-level row elements */
  feEachItems: Map<string, Element[]>
  /* array delta path only — keyValue at each index */
  feEachItemOrder?: string[]
  /** keyValue → bindings registered by bindings inside the row */
  bindings: Map<string, EachBinding[]>
  /** keyValue → last-seen item reference (for change detection) */
  lastItems: Map<string, unknown>
  /** Unsubscribe from the list signal — called when this wrapper is removed */
  cleanup?: () => void
  /** Key → current item map — populated by wireEach for O(1) onEvent row resolution. */
  itemsByKey?: Map<string, unknown>
}

const STATES = new WeakMap<Element, EachState>()

export function setEachState(wrapper: Element, state: EachState): void {
  STATES.set(wrapper, state)
}

export function getEachState(wrapper: Element): EachState | undefined {
  return STATES.get(wrapper)
}

export function registerEachBinding(
  state: EachState,
  keyValue: string,
  field: string,
  apply: (value: unknown) => void,
): void {
  let list = state.bindings.get(keyValue)
  if (!list) {
    list = []
    state.bindings.set(keyValue, list)
  }
  list.push({ field, apply })
}


---

# src/runtime/hydrate.ts
// src/runtime/hydrate.ts
//
// Read `<script type="application/json" id="onewhoknows-state">` and set each
// registered signal to its server-rendered value. Computeds recompute
// automatically; actions have no state to hydrate.
//
// Called by runOnPageLoad before wiring — hydration must complete before
// subscribers attach, so the first subscribe call (immediate, with current
// value) reflects the SSR state and the DOM matches what the server rendered.

import { lookup } from './registry.ts'

const STATE_SCRIPT_ID = 'onewhoknows-state'

export function hydrate(): void {
  const script = document.getElementById(STATE_SCRIPT_ID)
  if (!script || !script.textContent) return

  let data: Record<string, unknown>
  try {
    data = JSON.parse(script.textContent)
  } catch {
    console.error(`@onewhoknows/state: failed to parse #${STATE_SCRIPT_ID}`)
    return
  }

  for (const [id, value] of Object.entries(data)) {
    const source = lookup(id)
    if (!source) continue
    if (source.__kind === 'signal') {
      source.set(value)
    } else if (source.__kind === 'array') {
      source.set(value as unknown[])
    }
  }
}


---

# src/runtime/registry.ts
// src/runtime/registry.ts
//
// The flat state registry — `Map<__id, StateValue>`. Populated by:
//   1. Compiled proxies (generated by @onewhoknows/state/compile) on module load
//   2. `register()` called by runOnPageLoad (if the user passes compiled modules)
//
// Lookup is O(1) — used by hydrate, wireElement, and the server-side serializer.

import type { StateValue } from '../types.ts'
import { removePersistSignal } from '../fe/persist/removePersistSignal.ts'

const registry = new Map<string, StateValue>()

/**
 * Register every state value from a compiled proxy.
 * Reads each value's `__id` — skips values without one (raw signals, non-state exports).
 *
 * Called automatically by the generated `.state/<base>.ts` proxy at module load.
 */
export function register(state: Record<string, StateValue>): void {
  for (const value of Object.values(state)) {
    const id = (value as { __id?: string }).__id
    if (typeof id === 'string') {
      registry.set(id, value)
    }
  }
}

/** Look up a state value by its `__id`. Returns undefined if not registered. */
export function lookup(id: string): StateValue | undefined {
  return registry.get(id)
}

/** Clear the registry. For tests. */
export function clearRegistry(): void {
  registry.clear()
}

/** Return all [id, value] pairs. Used by the SSR serializer. */
export function entries(): [string, StateValue][] {
  return Array.from(registry.entries())
}

/**
 * Remove a value from the registry. Also cleans up the persist map if the
 * value was a signal — otherwise `signalsByKey` keeps a strong reference to
 * the removed signal (leak across HMR).
 */
export function unregister(id: string): void {
  const val = registry.get(id)
  if (val && (val.__kind === 'signal' || val.__kind === 'array')) {
    removePersistSignal(val)
  }
  registry.delete(id)
}


---

# src/runtime/rewireChangeListeners.ts
// src/runtime/rewireChangeListeners.ts
//
// Called from the compiled proxy's `import.meta.hot.accept` after
// `transferSignals` + `register` — re-wires every `data-state-on-change`
// element with the HMR-updated changeListener.
//
// Steps per element:
//   1. Call old unsubs stored on the element (detach old subscriptions)
//   2. Remove the per-element marker (`data-state-on-change-wired`)
//   3. Call wireOnChange — which looks up the NEW listener from the registry,
//      calls it (isSetup=false → runs tracking + fresh subscriptions),
//      returns new unsubs, stores them, sets the marker
//
// SSR-safe — no-op when `document` is undefined.

import { wireOnChange } from './wire/wireOnChange.ts'

export function rewireChangeListeners(): void {
  if (typeof document === 'undefined') return

  for (const el of document.querySelectorAll('[data-state-on-change]')) {
    const unsubs = (el as unknown as { __changeListenerUnsubs?: Array<() => void> }).__changeListenerUnsubs
    if (unsubs && unsubs.length > 0) {
      for (const unsub of unsubs) unsub()
    }
    ; (el as unknown as { __changeListenerUnsubs: Array<() => void> }).__changeListenerUnsubs = []
    el.removeAttribute('data-state-on-change-wired')
    wireOnChange(el)
  }
}


---

# src/runtime/runOnDemand.ts
// src/runtime/runOnDemand.ts
//
// Wire a specific root's subtree — for HTML fragments inserted after initial
// page load (e.g., after `container.innerHTML = await fetchFragment()`).

import { wireTree } from './wire/wireTree.ts'

export function runOnDemand(root: Document | Element = document): void {
  wireTree(root)
}


---

# src/runtime/runOnPageLoad.ts
// src/runtime/runOnPageLoad.ts

import { hydrate } from './hydrate.ts'
import { wireTree } from './wire/wireTree.ts'
import { startStorageSync } from '../fe/persist/startStorageSync.ts'

export async function runOnPageLoad(): Promise<void> {
  if (typeof document === 'undefined') return

  if (document.readyState === 'loading') {
    await new Promise<void>((resolve) => {
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true })
    })
  }

  hydrate()
  wireTree(document)
  startStorageSync()
}


---

# src/runtime/transferSignals.ts
// src/runtime/transferSignals.ts
//
// Transfer signals across HMR — and clean up registry entries for keys
// that were removed from the source file. Without the cleanup, a key
// removed in a `.state.ts` file leaves its registry entry forever
// (overwritten on HMR only when the key still exists).

import { removePersistSignal } from '../fe/persist/removePersistSignal.ts'
import { unregister } from './registry.ts'
import type { Signal, Computed } from '../types.ts'
import { getSubscribers } from '../fe/subscribers/getSubscribers.ts'

type Value = { __kind?: string, __id?: string }

function kindOrder(v: unknown): number {
  const kind = (v as { __kind?: string } | undefined)?.__kind
  if (kind === 'signal') return 0
  if (kind === 'computed') return 1
  return 2
}

export function transferSignals(
  oldProxy: Record<string, unknown>,
  newProxy: Record<string, unknown>,
): void {
  const keys = Object.keys(oldProxy).sort(
    (a, b) => kindOrder(oldProxy[a]) - kindOrder(oldProxy[b]),
  )

  for (const key of keys) {
    const oldVal = oldProxy[key] as Value | undefined
    const newVal = newProxy[key] as Value | undefined

    if (!newVal) {
      // Key was removed from the source file — clean up registry + persist
      if (oldVal?.__id) unregister(oldVal.__id)
      if (oldVal?.__kind === 'signal') removePersistSignal(oldVal)
      continue
    }

    if (!oldVal) continue

    if (oldVal.__kind === 'signal' && newVal.__kind === 'signal') {
      const oldSig = oldVal as unknown as Signal<unknown>
      const newSig = newVal as unknown as Signal<unknown>
      newSig.set(oldSig.get())
      for (const sub of getSubscribers(oldSig)) {
        newSig.subscribe(sub as (v: unknown) => void)
      }
      removePersistSignal(oldSig)
    } else if (oldVal.__kind === 'computed' && newVal.__kind === 'computed') {
      const oldComp = oldVal as unknown as Computed<unknown>
      const newComp = newVal as unknown as Computed<unknown>
      for (const sub of getSubscribers(oldComp)) {
        newComp.subscribe(sub as (v: unknown) => void)
      }
    }
  }
}


---

# src/runtime/transferSignals/handleRemovedKey.ts
// src/runtime/transferSignals/handleRemovedKey.ts

import { unregister } from '../registry.ts'
import { removePersistSignal } from '../../fe/persist/removePersistSignal.ts'


type Value = { __kind?: string; __id?: string }


export function handleRemovedKey(oldVal: Value | undefined): void {
  if (oldVal?.__id) unregister(oldVal.__id)
  if (oldVal?.__kind === 'signal' || oldVal?.__kind === 'array') {
    removePersistSignal(oldVal)
  }
}


---

# src/runtime/transferSignals/sortKeysByKind.ts
// src/runtime/transferSignals/sortKeysByKind.ts

function kindOrder(v: unknown): number {
  const kind = (v as { __kind?: string } | undefined)?.__kind
  if (kind === 'signal') return 0
  if (kind === 'computed') return 1
  if (kind === 'array') return 2
  return 3
}

export function sortKeysByKind(
  keys: string[],
  proxy: Record<string, unknown>,
): string[] {
  return [...keys].sort((a, b) => kindOrder(proxy[a]) - kindOrder(proxy[b]))
}


---

# src/runtime/transferSignals/transferArray.ts
// src/runtime/transferSignals/transferArray.ts

import type { ArraySignal, ArrayDelta, Source } from '../../types.ts'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'
import { getDeltaSubscribers } from '../../fe/subscribers/getDeltaSubscribers.ts'
import { removePersistSignal } from '../../fe/persist/removePersistSignal.ts'


export function transferArray(
  oldArr: ArraySignal<unknown>,
  newArr: ArraySignal<unknown>,
): void {
  newArr.set([...oldArr.get()])
  for (const sub of getSubscribers(oldArr as unknown as Source)) {
    newArr.subscribe(sub as (list: readonly unknown[]) => void)
  }
  for (const sub of getDeltaSubscribers(oldArr)) {
    newArr.subscribeDelta(sub as (delta: ArrayDelta<unknown>) => void)
  }
  removePersistSignal(oldArr)
}


---

# src/runtime/transferSignals/transferComputed.ts
// src/runtime/transferSignals/transferComputed.ts

import type { Computed, Source } from '../../types.ts'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'


export function transferComputed(oldComp: Computed<unknown>, newComp: Computed<unknown>): void {
  for (const sub of getSubscribers(oldComp as unknown as Source)) {
    newComp.subscribe(sub as (v: unknown) => void)
  }
}


---

# src/runtime/transferSignals/transferSignal.ts
// src/runtime/transferSignals/transferSignal.ts

import type { Signal, Source } from '../../types.ts'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'
import { removePersistSignal } from '../../fe/persist/removePersistSignal.ts'


export function transferSignal(oldSig: Signal<unknown>, newSig: Signal<unknown>): void {
  newSig.set(oldSig.get())

  for (const sub of getSubscribers(oldSig as unknown as Source)) {
    newSig.subscribe(sub as (v: unknown) => void)
  }

  removePersistSignal(oldSig)
}


---

# src/runtime/transferSignals/transferSignals.ts
// src/runtime/transferSignals/transferSignals.ts
//
// Orchestrator — sorts keys by kind and dispatches to the appropriate
// transfer function. Removed keys clean up registry + persist.

import type { Signal, Computed, ArraySignal } from '../../types.ts'
import { sortKeysByKind } from './sortKeysByKind.ts'
import { transferSignal } from './transferSignal.ts'
import { transferComputed } from './transferComputed.ts'
import { transferArray } from './transferArray.ts'
import { handleRemovedKey } from './handleRemovedKey.ts'

type Value = { __kind?: string; __id?: string }

export function transferSignals(
  oldProxy: Record<string, unknown>,
  newProxy: Record<string, unknown>,
): void {
  const keys = sortKeysByKind(Object.keys(oldProxy), oldProxy)

  for (const key of keys) {
    const oldVal = oldProxy[key] as Value | undefined
    const newVal = newProxy[key] as Value | undefined

    if (!newVal) {
      handleRemovedKey(oldVal)
      continue
    }
    if (!oldVal) continue

    if (oldVal.__kind === 'signal' && newVal.__kind === 'signal') {
      transferSignal(oldVal as unknown as Signal<unknown>, newVal as unknown as Signal<unknown>)
    } else if (oldVal.__kind === 'computed' && newVal.__kind === 'computed') {
      transferComputed(oldVal as unknown as Computed<unknown>, newVal as unknown as Computed<unknown>)
    } else if (oldVal.__kind === 'array' && newVal.__kind === 'array') {
      transferArray(oldVal as unknown as ArraySignal<unknown>, newVal as unknown as ArraySignal<unknown>)
    }
  }
}


---

# src/runtime/wire/resolveRowFromElement.ts
// src/runtime/wire/resolveRowFromElement.ts
//
// Shared row resolver for wireOnEvent / wireOnMount / wireOnChange.
// Given an element inside an `each` row, resolves the current row item via:
//   1. closest('[data-each-item]') → rowKey
//   2. closest('[data-state-each]') → EachState
//   3. O(1) lookup via itemsByKey (fallback to O(n) list scan)
//
// Returns undefined if any link is missing.

import { lookup } from '../registry.ts'
import { getEachState } from '../eachState.ts'

export function resolveRowFromElement(el: Element): unknown {
  const rowEl = el.closest('[data-each-item]')
  if (!rowEl) return undefined
  const rowKey = rowEl.getAttribute('data-each-item')
  if (!rowKey) return undefined
  const wrapper = el.closest('[data-state-each]')
  if (!wrapper) return undefined
  const state = getEachState(wrapper)
  if (!state) return undefined

  if (state.itemsByKey && state.itemsByKey.size > 0) {
    return state.itemsByKey.get(rowKey)
  }

  const listSignal = lookup(state.listId)
  if (!listSignal || listSignal.__kind !== 'signal') return undefined
  const list = listSignal.get() as Array<Record<string, unknown>>
  return list.find((item) => String(item[state.keyField]) === rowKey)
}


---

# src/runtime/wire/wireEach/addOneEachItem.ts
// src/runtime/wire/wireEach/addOneEachItem.ts
//
// O(1) add at index. Extracts the keyValue, splices it into feEachItemOrder,
// inserts cloned template elements before the existing element at index,
// wires bindings, applies bindings for initial values.

import { wireTree } from '../wireTree.ts'
import { getEachState, type EachState } from '../../eachState.ts'
import { cloneTemplateEachItem } from './cloneTemplateEachItem.ts'

export function addOneEachItem(
  wrapper: Element,
  state: EachState,
  item: unknown,
  index: number,
  keyValue: string,
): void {
  const order = state.feEachItemOrder
  if (!order || !state.template) return

  const template = state.template
  const elements = cloneTemplateEachItem(template, keyValue)
  if (elements.length === 0) return

  // Insert into DOM before the existing element at this index, or before
  // the template if we're appending at the end.
  const existingKey = order[index]
  const referenceEl = existingKey
    ? state.feEachItems.get(existingKey)?.[0] ?? template
    : template

  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl)
  }

  // Update order + maps
  order.splice(index, 0, keyValue)
  state.feEachItems.set(keyValue, elements)
  state.lastItems.set(keyValue, item)
  state.itemsByKey?.set(keyValue, item)

  // Wire bindings
  for (const el of elements) wireTree(el)

  // Apply bindings for initial values
  const bindings = state.bindings.get(keyValue)
  if (bindings) {
    for (const binding of bindings) {
      binding.apply((item as Record<string, unknown>)[binding.field])
    }
  }
}


---

# src/runtime/wire/wireEach/cloneTemplateEachItem.ts
// src/runtime/wire/wireEach/cloneTemplateEachItem.ts
//
// Clone the template's content and substitute `__KEY__` in every element
// (top-level + descendants). Returns the top-level elements — the caller
// inserts them before the template element.

import { substituteKey } from './substituteKey.ts'

export function cloneTemplateEachItem(template: HTMLTemplateElement, keyValue: string): Element[] {
  const fragment = template.content.cloneNode(true) as DocumentFragment
  const elements = Array.from(fragment.children)

  for (const el of elements) {
    substituteKey(el, keyValue)
    for (const desc of Array.from(el.querySelectorAll('*'))) {
      substituteKey(desc, keyValue)
    }
  }
  return elements
}


---

# src/runtime/wire/wireEach/collectEachItems.ts
// src/runtime/wire/wireEach/collectEachItems.ts
//
// Scan direct children of an each wrapper and group elements that carry a
// `data-each-item` attribute by their key value.
//
// - Elements without data-each-item are skipped (not each items — could be
//   a template element, a header, other content).
// - The template row itself (data-each-item="__KEY__") is skipped — it's a
//   placeholder clone, not an actual item.
// - Fragment rows produce multiple elements per key — all grouped under the
//   same key, preserving document order.

const EACH_ITEM_ATTR = 'data-each-item'

export function collectEachItems(wrapper: Element): Map<string, Element[]> {
  const eachItems = new Map<string, Element[]>()

  for (const child of Array.from(wrapper.children)) {
    const keyValue = child.getAttribute(EACH_ITEM_ATTR)
    if (!keyValue) continue
    if (keyValue === '__KEY__') continue

    let arr = eachItems.get(keyValue)
    if (!arr) {
      arr = []
      eachItems.set(keyValue, arr)
    }
    arr.push(child)
  }

  return eachItems
}


---

# src/runtime/wire/wireEach/diff.ts
// src/runtime/wire/wireEach/diff.ts

import { lookup } from '../../registry.ts'
import type { EachState } from '../../eachState.ts'
import type { Signal } from '../../../types.ts'
import { reconcileEachItems } from './reconcileEachItems.ts'
import { reorderEachItems } from './reorderEachItems.ts'

export function diff(wrapper: Element, state: EachState): void {
  const currentList = lookup(state.listId)
  if (!currentList || currentList.__kind !== 'signal') return

  const newList = (currentList as Signal<unknown[]>).get() as Array<Record<string, unknown>>

  const { orderChanged } = reconcileEachItems(wrapper, state, newList)
  if (orderChanged) {
    reorderEachItems(wrapper, state, newList)
  }
}


---

# src/runtime/wire/wireEach/findTemplateInChildren.ts
// src/runtime/wire/wireEach/findTemplateInChildren.ts
//
// Find the `<template data-each-template>` among DIRECT children of an each
// wrapper. Must scan only direct children — `querySelector` would find
// nested templates inside a nested `each` (they appear earlier in document
// order), causing `insertBefore(el, wrong-template)` NotFoundErrors.
//
// Returns the first matching template, or null if none.

const TEMPLATE_ATTR = 'data-each-template'

export function findTemplateInChildren(
  wrapper: Element,
): HTMLTemplateElement | null {
  for (const child of Array.from(wrapper.children)) {
    if (child.tagName === 'TEMPLATE' && child.hasAttribute(TEMPLATE_ATTR)) {
      return child as HTMLTemplateElement
    }
  }
  return null
}


---

# src/runtime/wire/wireEach/handleArrayDelta.ts
// src/runtime/wire/wireEach/handleArrayDelta.ts
//
// Dispatch array delta to the corresponding each handler.
// Each handler is O(1) DOM work per mutation.

import type { EachState } from '../../eachState.ts'
import type { ArrayDelta } from '../../../types.ts'
import { addOneEachItem } from './addOneEachItem.ts'
import { removeOneEachItem } from './removeOneEachItem.ts'
import { updateOneEachItem } from './updateOneEachItem.ts'
import { moveOneEachItem } from './moveOneEachItem.ts'
import { reconcileEachItems } from './reconcileEachItems.ts'

export function handleArrayDelta(
  wrapper: Element,
  state: EachState,
  delta: ArrayDelta<unknown>,
): void {
  const order = state.feEachItemOrder
  if (!order) return

  switch (delta.kind) {
    case 'add': {
      const keyValue = String((delta.item as Record<string, unknown>)[state.keyField])
      addOneEachItem(wrapper, state, delta.item, delta.index, keyValue)
      break
    }
    case 'remove': {
      const keyValue = order[delta.index]
      if (!keyValue) return
      removeOneEachItem(state, delta.index, keyValue)
      break
    }
    case 'update': {
      const keyValue = order[delta.index]
      if (!keyValue) return
      updateOneEachItem(state, keyValue, delta.item)
      break
    }
    case 'move': {
      const keyValue = order[delta.from]
      if (!keyValue) return
      moveOneEachItem(wrapper, state, delta.from, delta.to, keyValue)
      break
    }
    case 'set': {
      reconcileEachItems(wrapper, state, delta.list as Array<Record<string, unknown>>)
      break
    }
  }
}


---

# src/runtime/wire/wireEach/moveOneEachItem.ts
// src/runtime/wire/wireEach/moveOneEachItem.ts

import type { EachState } from '../../eachState.ts'

export function moveOneEachItem(
  wrapper: Element,
  state: EachState,
  from: number,
  to: number,
  keyValue: string,
): void {
  const order = state.feEachItemOrder
  if (!order) return

  const elements = state.feEachItems.get(keyValue)
  if (!elements) return

  // Update order — splice out then in at target
  order.splice(from, 1)
  order.splice(to, 0, keyValue)

  // Update DOM — insert before element at target+1 (or template if at end)
  const referenceKey = order[to + 1]
  const referenceEl = referenceKey
    ? state.feEachItems.get(referenceKey)?.[0] ?? state.template
    : state.template

  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl ?? null)
  }
}


---

# src/runtime/wire/wireEach/primeEachStateFromList.ts
// src/runtime/wire/wireEach/primeEachStateFromList.ts
//
// Populate state.lastItems and state.itemsByKey from the current list at
// wire time. Two reasons:
//
//   1. lastItems is used by updateEachItems as the Object.is baseline — if
//      it's empty at wire time, the first diff would treat every item as
//      "new" and re-apply bindings even though SSR already set the DOM.
//
//   2. itemsByKey is used by onEvent/wireOnMount/wireOnChange for O(1)
//      row resolution. Without priming it, the first click resolves via
//      O(n) list scan instead of the fast Map path.
//
// Called AFTER wiring existing rows but BEFORE subscribing — bindings
// must be registered (via wireTree on each row) before updateEachItems
// runs.

import type { EachState } from '../../eachState.ts'

export function primeEachStateFromList(
  state: EachState,
  initialList: Array<Record<string, unknown>>,
): void {
  for (const item of initialList) {
    const keyValue = String(item[state.keyField])
    state.lastItems.set(keyValue, item)
    state.itemsByKey!.set(keyValue, item)
  }
}


---

# src/runtime/wire/wireEach/reconcileEachItems.ts
// src/runtime/wire/wireEach/reconcileEachItems.ts
//
// Combined remove / add / update pass for each items.
//
// Returns `{ orderChanged }` — true when the DOM order needs adjustment
// (reorderEachItems should run), false when the DOM order already matches
// newList (skip reorder).
//
// Order detection: after all passes, the `state.feEachItems` Map reflects
// the current DOM order (existing items keep Map positions; adds append at
// end matching the insertBefore-template position). Compare the Map's key
// order against newList's key order:
//   - Equal → no reorder needed (update-only diffs, push-at-end, remove
//     without disturbing order)
//   - Different → reorder needed (move, add-at-middle, etc.)

import { getEachState, type EachState } from '../../eachState.ts'
import { wireTree } from '../wireTree.ts'
import { cloneTemplateEachItem } from './cloneTemplateEachItem.ts'

export function reconcileEachItems(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): { orderChanged: boolean } {
  const newKeys = new Set<string>()
  const toAdd: Array<Record<string, unknown>> = []
  let matched = 0

  // ─── PASS 1: single pass over newList ─────────────────────────────
  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    newKeys.add(keyValue)

    if (state.feEachItems.has(keyValue)) {
      matched++
      const oldItem = state.lastItems.get(keyValue)
      if (Object.is(oldItem, item)) continue

      const bindings = state.bindings.get(keyValue)
      if (bindings) {
        for (const binding of bindings) {
          binding.apply(item[binding.field])
        }
      }
      state.lastItems.set(keyValue, item)
      state.itemsByKey?.set(keyValue, item)
    } else {
      toAdd.push(item)
    }
  }

  // ─── PASS 2: removals ────────────────────────────────────────────
  if (matched < state.feEachItems.size) {
    for (const [keyValue, elements] of state.feEachItems) {
      if (newKeys.has(keyValue)) continue

      for (const el of elements) {
        if (el.childElementCount > 0) {
          for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
            const nestedState = getEachState(nested)
            if (nestedState?.cleanup) nestedState.cleanup()
          }
        }
        el.remove()
      }

      state.feEachItems.delete(keyValue)
      state.bindings.delete(keyValue)
      state.lastItems.delete(keyValue)
      state.itemsByKey?.delete(keyValue)
    }
  }

  // ─── PASS 3: adds ────────────────────────────────────────────────
  for (const item of toAdd) {
    const keyValue = String(item[state.keyField])
    if (!state.template) continue

    const template = state.template
    const elements = cloneTemplateEachItem(template, keyValue)
    if (elements.length === 0) continue

    for (const el of elements) {
      wrapper.insertBefore(el, template)
    }
    state.feEachItems.set(keyValue, elements)

    for (const el of elements) wireTree(el)
    state.lastItems.set(keyValue, item)
    state.itemsByKey?.set(keyValue, item)

    const bindings = state.bindings.get(keyValue)
    if (bindings) {
      for (const binding of bindings) {
        binding.apply(item[binding.field])
      }
    }
  }

  // ─── ORDER CHECK ─────────────────────────────────────────────────
  // Compare the current Map key order (= DOM order after adds/removes)
  // against the target newList order. If they match, reorder is a no-op.
  const newOrder: string[] = []
  for (const item of newList) {
    newOrder.push(String(item[state.keyField]))
  }
  const currentOrder = Array.from(state.feEachItems.keys())

  let orderChanged = currentOrder.length !== newOrder.length
  if (!orderChanged) {
    for (let i = 0; i < currentOrder.length; i++) {
      if (currentOrder[i] !== newOrder[i]) {
        orderChanged = true
        break
      }
    }
  }

  return { orderChanged }
}


---

# src/runtime/wire/wireEach/reconcileEachItems/addNew.ts
// src/runtime/wire/wireEach/reconcileEachItems/addNew.ts

import type { EachState } from '../../../eachState.ts'
import { wireTree } from '../../wireTree.ts'
import { cloneTemplateEachItem } from '../cloneTemplateEachItem.ts'

export function addNew(
  wrapper: Element,
  state: EachState,
  toAdd: Array<Record<string, unknown>>,
): void {
  for (const item of toAdd) {
    const keyValue = String(item[state.keyField])
    if (!state.template) continue

    const template = state.template
    const elements = cloneTemplateEachItem(template, keyValue)
    if (elements.length === 0) continue

    for (const el of elements) {
      wrapper.insertBefore(el, template)
    }
    state.feEachItems.set(keyValue, elements)

    for (const el of elements) wireTree(el)
    state.lastItems.set(keyValue, item)
    state.itemsByKey?.set(keyValue, item)

    const bindings = state.bindings.get(keyValue)
    if (bindings) {
      for (const binding of bindings) {
        binding.apply(item[binding.field])
      }
    }
  }
}


---

# src/runtime/wire/wireEach/reconcileEachItems/checkOrderChanged.ts
// src/runtime/wire/wireEach/reconcileEachItems/checkOrderChanged.ts

import type { EachState } from '../../../eachState.ts'

export function checkOrderChanged(
  state: EachState,
  newList: Array<Record<string, unknown>>,
): boolean {
  const newOrder: string[] = []
  for (const item of newList) {
    newOrder.push(String(item[state.keyField]))
  }
  const currentOrder = Array.from(state.feEachItems.keys())

  if (currentOrder.length !== newOrder.length) return true
  for (let i = 0; i < currentOrder.length; i++) {
    if (currentOrder[i] !== newOrder[i]) return true
  }
  return false
}


---

# src/runtime/wire/wireEach/reconcileEachItems/reconcileEachItems.ts
// src/runtime/wire/wireEach/reconcileEachItems/reconcileEachItems.ts
//
// Orchestrator for the reconcile passes. Returns { orderChanged } for diff()
// to gate reorderEachItems.

import type { EachState } from '../../../eachState.ts'
import { scanAndUpdate } from './scanAndUpdate.ts'
import { removeOrphans } from './removeOrphans.ts'
import { addNew } from './addNew.ts'
import { checkOrderChanged } from './checkOrderChanged.ts'

export function reconcileEachItems(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): { orderChanged: boolean } {
  const { newKeys, toAdd, matched } = scanAndUpdate(state, newList)
  removeOrphans(state, newKeys, matched)
  addNew(wrapper, state, toAdd)
  const orderChanged = checkOrderChanged(state, newList)

  // Sync feEachItemOrder for array-sourced each (delta protocol path)
  if (state.feEachItemOrder) {
    state.feEachItemOrder.length = 0
    for (const item of newList) {
      state.feEachItemOrder.push(String(item[state.keyField]))
    }
  }

  return { orderChanged }
}


---

# src/runtime/wire/wireEach/reconcileEachItems/removeOrphans.ts
// src/runtime/wire/wireEach/reconcileEachItems/removeOrphans.ts

import { getEachState, type EachState } from '../../../eachState.ts'

export function removeOrphans(
  state: EachState,
  newKeys: Set<string>,
  matched: number,
): void {
  if (matched >= state.feEachItems.size) return

  for (const [keyValue, elements] of state.feEachItems) {
    if (newKeys.has(keyValue)) continue

    for (const el of elements) {
      if (el.childElementCount > 0) {
        for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
          const nestedState = getEachState(nested)
          if (nestedState?.cleanup) nestedState.cleanup()
        }
      }
      el.remove()
    }

    state.feEachItems.delete(keyValue)
    state.bindings.delete(keyValue)
    state.lastItems.delete(keyValue)
    state.itemsByKey?.delete(keyValue)
  }
}


---

# src/runtime/wire/wireEach/reconcileEachItems/scanAndUpdate.ts
// src/runtime/wire/wireEach/reconcileEachItems/scanAndUpdate.ts

import type { EachState } from '../../../eachState.ts'

export function scanAndUpdate(
  state: EachState,
  newList: Array<Record<string, unknown>>,
): {
  newKeys: Set<string>
  toAdd: Array<Record<string, unknown>>
  matched: number
} {
  const newKeys = new Set<string>()
  const toAdd: Array<Record<string, unknown>> = []
  let matched = 0

  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    newKeys.add(keyValue)

    if (state.feEachItems.has(keyValue)) {
      matched++
      const oldItem = state.lastItems.get(keyValue)
      if (Object.is(oldItem, item)) continue

      const bindings = state.bindings.get(keyValue)
      if (bindings) {
        for (const binding of bindings) {
          binding.apply(item[binding.field])
        }
      }
      state.lastItems.set(keyValue, item)
      state.itemsByKey?.set(keyValue, item)
    } else {
      toAdd.push(item)
    }
  }

  return { newKeys, toAdd, matched }
}


---

# src/runtime/wire/wireEach/removeOneEachItem.ts
// src/runtime/wire/wireEach/removeOneEachItem.ts

import { getEachState, type EachState } from '../../eachState.ts'

export function removeOneEachItem(
  state: EachState,
  index: number,
  keyValue: string,
): void {
  const order = state.feEachItemOrder
  if (!order) return

  const elements = state.feEachItems.get(keyValue)
  if (!elements) return

  for (const el of elements) {
    if (el.childElementCount > 0) {
      for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
        const nestedState = getEachState(nested)
        if (nestedState?.cleanup) nestedState.cleanup()
      }
    }
    el.remove()
  }

  order.splice(index, 1)
  state.feEachItems.delete(keyValue)
  state.bindings.delete(keyValue)
  state.lastItems.delete(keyValue)
  state.itemsByKey?.delete(keyValue)
}


---

# src/runtime/wire/wireEach/reorderEachItems.ts
// src/runtime/wire/wireEach/reorderEachItems.ts
//
// Reorder DOM children to match the new list order. Uses a backward walk —
// for each expected element (from last to first), verify it's directly before
// its expected follower (or the template for the last element). Only call
// insertBefore when the position is wrong.
//
// This is the "skip no-op diffs" optimization: when the order hasn't changed
// (typical for model input keystrokes, single-item updates, etc.) all
// `nextElementSibling` checks pass and zero DOM mutations fire. Critical for
// avoiding wasted work + spurious side effects (blur on focused inputs,
// MutationObserver churn, CSS animation resets).

import type { EachState } from '../../eachState.ts'

export function reorderEachItems(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): void {
  if (!state.template) return
  const template = state.template

  // Flatten the expected DOM element order (fragment rows produce multiple
  // elements per item)
  const expected: Element[] = []
  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    const elements = state.feEachItems.get(keyValue)
    if (!elements) continue
    expected.push(...elements)
  }

  // Walk backwards — each element should be directly before the next
  // expected element, or the template for the last. The backward direction
  // is important: placing element i requires its successor to already be
  // in position, which the backward walk guarantees.
  for (let i = expected.length - 1; i >= 0; i--) {
    const el = expected[i]!
    const expectedNext = i === expected.length - 1 ? template : expected[i + 1]!
    if (el.nextElementSibling !== expectedNext) {
      wrapper.insertBefore(el, expectedNext)
    }
  }
}


---

# src/runtime/wire/wireEach/subscribeSkipFirst.ts
// src/runtime/wire/wireEach/subscribeSkipFirst.ts
//
// Subscribe to a signal but skip the initial synchronous fire. Signal.subscribe
// invokes the callback immediately with the current value — callers that
// already have the SSR-correct DOM state don't want to react to that
// "initial value" notification since it represents what's already in the DOM.
//
// Returns the unsubscribe function from the underlying subscribe.

import type { Signal } from '../../../types.ts'

export function subscribeSkipFirst<T>(
  signal: Signal<T>,
  callback: (v: T) => void,
): () => void {
  let isFirst = true
  return signal.subscribe((v) => {
    if (isFirst) {
      isFirst = false
      return
    }
    callback(v)
  })
}


---

# src/runtime/wire/wireEach/substituteKey.ts
// src/runtime/wire/wireEach/substituteKey.ts
//
// Replace `__KEY__` placeholders with the actual key value in an element's
// attributes. Used by `cloneTemplateEachItem` when cloning a template for a new
// list item.

export function substituteKey(el: Element, keyValue: string): void {
  for (const attrName of el.getAttributeNames()) {
    const attrValue = el.getAttribute(attrName)
    if (!attrValue || !attrValue.includes('__KEY__')) continue
    el.setAttribute(attrName, attrValue.replace(/__KEY__/g, keyValue))
  }
}


---

# src/runtime/wire/wireEach/updateOneEachItem.ts
// src/runtime/wire/wireEach/updateOneEachItem.ts

import type { EachState } from '../../eachState.ts'

export function updateOneEachItem(
  state: EachState,
  keyValue: string,
  item: unknown,
): void {
  const oldItem = state.lastItems.get(keyValue)
  if (Object.is(oldItem, item)) return

  const bindings = state.bindings.get(keyValue)
  if (bindings) {
    for (const binding of bindings) {
      binding.apply((item as Record<string, unknown>)[binding.field])
    }
  }
  state.lastItems.set(keyValue, item)
  state.itemsByKey?.set(keyValue, item)
}


---

# src/runtime/wire/wireEach/wireEach.ts
// src/runtime/wire/wireEach/wireEach.ts
//
// Handle `data-state-each` — list reconciliation entry point.
//
// Flow:
//   1. Read attributes + lookup list signal — VALIDATE first
//   2. Clean up previous state (if any) — only after validation succeeds
//   3. Find template + collect existing each item elements
//   4. Build EachState + register in WeakMap
//   5. Wire existing each item descendants (bindings register with state)
//   6. Prime lastItems + itemsByKey from initial list
//   7. Subscribe — skip initial diff if SSR count matches list length

import { diff } from './diff.ts'
import { wireTree } from '../wireTree.ts'
import { lookup } from '../../registry.ts'
import type { Signal } from '../../../types.ts'
import { collectEachItems } from './collectEachItems.ts'
import { subscribeSkipFirst } from './subscribeSkipFirst.ts'
import { primeEachStateFromList } from './primeEachStateFromList.ts'
import { findTemplateInChildren } from './findTemplateInChildren.ts'
import { setEachState, getEachState, type EachState } from '../../eachState.ts'
import { wireEachFromArray } from './wireEachFromArray.ts'

const EACH_ATTR = 'data-state-each'
const KEY_ATTR = 'data-state-key'

export function wireEach(wrapper: Element): void {
  // ── VALIDATE FIRST ─────────────────────────────────────────────────
  // If wireEach is called with bad config (missing attrs, unregistered
  // signal, wrong kind), don't tear down the previous working state.
  // The old subscription keeps running against the old signal — which may
  // still be alive even if it's no longer in the registry (e.g. HMR signal
  // removal — the signal object stays referenced by the old subscriber set
  // until cleanup). Preserving the old state means the element continues to
  // function until either a valid re-wire happens or the element is removed.
  const listId = wrapper.getAttribute(EACH_ATTR)
  const keyField = wrapper.getAttribute(KEY_ATTR)
  if (!listId || !keyField) return

  const listSignal = lookup(listId)
  if (!listSignal || listSignal.__kind !== 'signal') return

  if (listSignal.__kind === 'array') {
    wireEachFromArray(wrapper, listSignal, listId, keyField)
    return
  }
  if (listSignal.__kind !== 'signal') return

  // ── CLEANUP PREVIOUS STATE ─────────────────────────────────────────
  // Valid re-wire — the old state's subscription must be torn down before
  // the WeakMap is overwritten (otherwise the old subscription fires the
  // old diff against the orphaned state forever).
  const prev = getEachState(wrapper)
  prev?.cleanup?.()

  const template = findTemplateInChildren(wrapper)
  const feEachItems = collectEachItems(wrapper)

  const state: EachState = {
    listId,
    keyField,
    template,
    feEachItems,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
  setEachState(wrapper, state)

  // Wire existing each item descendants — bindings register with each state.
  // Must run BEFORE subscribe: on mismatch, the initial subscribe fires a
  // diff that applies bindings. If they weren't registered first, they'd
  // never apply (and lastItems would be populated, so subsequent identical-
  // value diffs would skip them too).
  for (const elements of feEachItems.values()) {
    for (const rowEl of elements) wireTree(rowEl)
  }

  const initialList = (listSignal as Signal<unknown[]>).get() as Array<Record<string, unknown>>
  primeEachStateFromList(state, initialList)

  const diffFn = () => diff(wrapper, state)

  // Skip initial diff when SSR item count matches list length — the DOM is
  // already correct by construction (hydrate sets client state = SSR JSON =
  // server state), so the initial diff would be a no-op verification pass.
  // On mismatch (hydration mismatch), run the initial diff to correct the DOM.
  const ssrMatchesList = feEachItems.size === initialList.length
  state.cleanup = ssrMatchesList
    ? subscribeSkipFirst(listSignal as Signal<unknown[]>, diffFn)
    : (listSignal as Signal<unknown[]>).subscribe(diffFn)
}


---

# src/runtime/wire/wireEach/wireEachFromArray.ts
// src/runtime/wire/wireEach/wireEachFromArray.ts
//
// Array-signal wire path — subscribes to deltas instead of whole-list.
// O(1) per delta handled by handleArrayDelta.

import { wireTree } from '../wireTree.ts'
import { setEachState, getEachState, type EachState } from '../../eachState.ts'
import { findTemplateInChildren } from './findTemplateInChildren.ts'
import { collectEachItems } from './collectEachItems.ts'
import { primeEachStateFromList } from './primeEachStateFromList.ts'
import { handleArrayDelta } from './handleArrayDelta.ts'
import { reconcileEachItems } from './reconcileEachItems.ts'
import type { ArraySignal } from '../../../types.ts'

export function wireEachFromArray(
  wrapper: Element,
  listSignal: ArraySignal<unknown>,
  listId: string,
  keyField: string,
): void {
  const prev = getEachState(wrapper)
  prev?.cleanup?.()

  const template = findTemplateInChildren(wrapper)
  const feEachItems = collectEachItems(wrapper)
  const feEachItemOrder = Array.from(feEachItems.keys())

  const state: EachState = {
    listId,
    keyField,
    template,
    feEachItems,
    feEachItemOrder,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
  setEachState(wrapper, state)

  // Wire existing rows — bindings register with each state
  for (const elements of feEachItems.values()) {
    for (const el of elements) wireTree(el)
  }

  const initialList = listSignal.get() as Array<Record<string, unknown>>
  primeEachStateFromList(state, initialList)

  // Hydration mismatch — reconcile once to fix DOM
  if (feEachItems.size !== initialList.length) {
    reconcileEachItems(wrapper, state, initialList)
  }

  state.cleanup = listSignal.subscribeDelta((delta) => {
    handleArrayDelta(wrapper, state, delta)
  })
}


---

# src/runtime/wire/wireElement.ts
// src/runtime/wireElement.ts
//
// Wire one element from its data-state-* attributes. Delegates to the
// per-attribute wiring functions in the order below. Idempotent — marks the
// element with `data-state-wired` after wiring so a second call is a no-op.
//
// Order matters:
//   wireSet       — sets signals before subscribers attach (wireText's initial
//                   render reads the freshly-set value)
//   wireText      — subscribes
//   wireSetAttribute — subscribes
//   wireModel     — subscribes + attaches input listener
//   wireOnEvent   — attaches event listeners
//   wireHtml      — sets innerHTML + wires descendants
//   wireOnMount   — fires mount listener LAST, after all other wiring is done

import { wireSet } from './wireSet.ts'
import { wireText } from './wireText.ts'
import { wireSetAttribute } from './wireSetAttribute.ts'
import { wireModel } from './wireModel.ts'
import { wireOnEvent } from './wireOnEvent/wireOnEvent.ts'
import { wireHtml } from './wireHtml.ts'
import { wireOnMount } from './wireOnMount.ts'
import { wireOnChange } from './wireOnChange.ts'
import { wireEach } from './wireEach/wireEach.ts'

const WIRED_MARKER = 'data-state-wired'

export function wireElement(el: Element): void {
  if (el.hasAttribute(WIRED_MARKER)) return

  wireEach(el)
  wireSet(el)
  wireText(el)
  wireSetAttribute(el)
  wireModel(el)
  wireOnEvent(el)
  wireHtml(el)
  wireOnMount(el)
  wireOnChange(el)

  el.setAttribute(WIRED_MARKER, '')
}


---

# src/runtime/wire/wireHtml.ts
// src/runtime/wire/wireHtml.ts

import { lookup } from '../registry.ts'
import { wireElement } from './wireElement.ts'

const HTML_ATTR = 'data-state-html'

export function wireHtml(el: Element): void {
  const id = el.getAttribute(HTML_ATTR)
  if (!id) return

  const source = lookup(id)
  if (!source || (source.__kind !== 'signal' && source.__kind !== 'computed')) return

  const elRef = new WeakRef(el)
  let unsub: (() => void) | null = null
  const apply = (value: unknown): void => {
    const derefed = elRef.deref()
    if (!derefed) {
      unsub?.()
      return
    }
    derefed.innerHTML = String(value ?? '')

    for (const descendant of Array.from(derefed.querySelectorAll('*'))) {
      if (hasStateAttribute(descendant)) {
        wireElement(descendant)
      }
    }
  }
  // subscribe fires immediately — runs the initial apply
  unsub = source.subscribe(apply)
}

function hasStateAttribute(el: Element): boolean {
  for (const name of el.getAttributeNames()) {
    if (name.startsWith('data-state-')) return true
  }
  return false
}


---

# src/runtime/wire/wireModel.ts
// src/runtime/wire/wireModel.ts

import { lookup } from '../registry.ts'
import type { Signal } from '../../types.ts'
import { parseEachFieldId } from '../../be/parseEachFieldId.ts'
import { getEachState, registerEachBinding } from '../eachState.ts'

const MODEL_ATTR = 'data-state-model'

export function wireModel(el: Element): void {
  const id = el.getAttribute(MODEL_ATTR)
  if (!id) return

  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return
  const input = el

  const parsed = parseEachFieldId(id)
  if (parsed) {
    const wrapper = el.closest('[data-state-each]')
    if (!wrapper) return
    const state = getEachState(wrapper)
    if (!state) return

    const { keyValue, field } = parsed

    registerEachBinding(state, keyValue, field, (value) => {
      input.value = String(value ?? '')
    })

    input.addEventListener('input', () => {
      const listSignal = lookup(state.listId)
      if (!listSignal || listSignal.__kind !== 'signal') return
      const newValue = input.value
        ; (listSignal as Signal<unknown[]>).update(({ value }) => {
          let idx = -1
          for (let i = 0; i < value.length; i++) {
            if (String((value[i] as Record<string, unknown>)[state.keyField]) === keyValue) {
              idx = i
              break
            }
          }
          if (idx === -1) return value
          const next = [...value]
          next[idx] = { ...(value[idx] as Record<string, unknown>), [field]: newValue }
          return next
        })
    })
    return
  }

  const source = lookup(id)
  if (!source || source.__kind !== 'signal') return

  const elRef = new WeakRef(input)
  let unsub: (() => void) | null = null
  const callback = (v: unknown): void => {
    const derefed = elRef.deref()
    if (!derefed) {
      unsub?.()
      return
    }
    derefed.value = String(v ?? '')
  }
  unsub = source.subscribe(callback)

  input.addEventListener('input', () => {
    ; (source as unknown as Signal<string>).set(input.value)
  })
}


---

# src/runtime/wire/wireOnChange.ts
// src/runtime/wire/wireOnChange.ts

import { lookup } from '../registry.ts'
import { makeDomContext } from '../../fe/makeDomContext.ts'
import { resolveRowFromElement } from './resolveRowFromElement.ts'
import type { ChangeContext } from '../../types.ts'

const ON_CHANGE_ATTR = 'data-state-on-change'
const WIRED_MARKER = 'data-state-on-change-wired'

export function wireOnChange(el: Element): void {
  if (el.hasAttribute(WIRED_MARKER)) return

  const raw = el.getAttribute(ON_CHANGE_ATTR)
  if (!raw) return

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return
  }

  if (!parsed || typeof parsed !== 'object') return
  const payload = parsed as Record<string, unknown>
  if (typeof payload.id !== 'string') return

  const action = lookup(payload.id)
  if (!action || action.__kind !== 'action') return

  const rawArgs = payload.args
  const actionArgs: Record<string, unknown> =
    rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
      ? (rawArgs as Record<string, unknown>)
      : {}

  const hasRow = payload.row === true

  let row: unknown = undefined
  if (hasRow) {
    row = resolveRowFromElement(el)
  }

  const domCtx = makeDomContext(el)
  const ctx: ChangeContext<Element, unknown, Record<string, unknown>> = {
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    el,
    feEachItem: row,
    beArgs: actionArgs,
    __isChangeContext: true,
  }

  const result = (action as unknown as (ctx: ChangeContext) => unknown)(ctx)
    ; (el as unknown as { __changeListenerUnsubs: Array<() => void> }).__changeListenerUnsubs =
      Array.isArray(result) ? (result as Array<() => void>) : []

  el.setAttribute(WIRED_MARKER, '')
}


---

# src/runtime/wire/wireOnEvent/resolveCurrentRowItem.ts
// src/runtime/wire/wireOnEvent/resolveCurrentRowItem.ts

import { resolveRowFromElement } from '../resolveRowFromElement.ts'

export function resolveCurrentRowItem(e: Event): unknown {
  const currentTarget = e.currentTarget as Element | null
  if (!currentTarget) return undefined
  return resolveRowFromElement(currentTarget)
}


---

# src/runtime/wire/wireOnEvent/wireOnEvent.ts
// src/runtime/wire/wireOnEvent/wireOnEvent.ts

import { lookup } from '../../registry.ts'
import { makeDomContext } from '../../../fe/makeDomContext.ts'
import { resolveCurrentRowItem } from './resolveCurrentRowItem.ts'
import type { EventContext, EventWith } from '../../../types.ts'

const ON_PREFIX = 'data-state-on-'
const ON_MOUNT_ATTR = 'data-state-on-mount'

export function wireOnEvent(el: Element): void {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(ON_PREFIX)) continue
    if (name === ON_MOUNT_ATTR) continue

    const eventName = name.slice(ON_PREFIX.length)
    if (!eventName) continue

    const raw = el.getAttribute(name)
    if (!raw) continue

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      continue
    }

    if (!parsed || typeof parsed !== 'object') continue
    const payload = parsed as Record<string, unknown>
    if (typeof payload.id !== 'string') continue

    const actionId = payload.id

    const beArgs: Record<string, unknown> = payload.beArgs && typeof payload.beArgs === 'object' && !Array.isArray(payload.beArgs)
      ? (payload.beArgs as Record<string, unknown>)
      : {}

    const options = payload.options as AddEventListenerOptions | undefined
    const hasFeEachItem = payload.feEachItem === true

    const listener = (e: Event) => {
      const action = lookup(actionId)
      if (!action || action.__kind !== 'action') return

      let feEachItem: unknown = undefined

      if (hasFeEachItem) {
        feEachItem = resolveCurrentRowItem(e)
        if (feEachItem === undefined) return
      }

      const domCtx = makeDomContext(el)

      const ctx: EventContext<Element, unknown, Record<string, unknown>> = {
        el,
        beArgs,
        feEachItem,
        doc: domCtx.doc,
        win: domCtx.win,
        html: domCtx.html,
        body: domCtx.body,
        __isEventContext: true,
        event: e as EventWith<Element>,
      };

      (action as (ctx: EventContext) => void)(ctx);
    }

    if (options && Object.keys(options).length > 0) {
      el.addEventListener(eventName, listener, options)
    } else {
      el.addEventListener(eventName, listener)
    }
  }
}


---

# src/runtime/wire/wireOnMount.ts
// src/runtime/wire/wireOnMount.ts

import { lookup } from '../registry.ts'
import type { MountContext } from '../../types.ts'
import { makeDomContext } from '../../fe/makeDomContext.ts'
import { resolveRowFromElement } from './resolveRowFromElement.ts'

const ON_MOUNT_ATTR = 'data-state-on-mount'

export function wireOnMount(el: Element): void {
  const spec = el.getAttribute(ON_MOUNT_ATTR)
  if (!spec) return

  let parsed: unknown
  try {
    parsed = JSON.parse(spec)
  } catch {
    return
  }

  if (!parsed || typeof parsed !== 'object') return
  const payload = parsed as Record<string, unknown>
  if (typeof payload.id !== 'string') return

  const action = lookup(payload.id)
  if (!action || action.__kind !== 'action') return

  const actionArgs: Record<string, unknown> = payload.beArgs && typeof payload.beArgs === 'object' && !Array.isArray(payload.beArgs)
    ? (payload.beArgs as Record<string, unknown>)
    : {}

  const hasRow = payload.feEachItem === true

  let feEachItem: unknown = undefined

  if (hasRow) {
    feEachItem = resolveRowFromElement(el)
    if (feEachItem === undefined) return
  }

  const domCtx = makeDomContext(el)

  const ctx: MountContext<Element, unknown, Record<string, unknown>> = {
    el,
    feEachItem,
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    beArgs: actionArgs,
    __isMountContext: true,
  };

  (action as (ctx: MountContext) => void)(ctx);
}


---

# src/runtime/wire/wireSet.ts
// src/runtime/wireSet.ts
//
// Handle `data-state-set-<signalId>="<jsonValue>"` attributes. Sets the named
// signal's value from the attribute's JSON payload. Runs before wireText so
// the text subscriber's initial call sees the set value (not the initial).

import { lookup } from '../registry.ts'

const SET_PREFIX = 'data-state-set-'

export function wireSet(el: Element): void {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(SET_PREFIX)) continue

    const signalId = name.slice(SET_PREFIX.length)
    if (!signalId) continue

    const raw = el.getAttribute(name)
    if (!raw) continue

    let value: unknown
    try {
      value = JSON.parse(raw)
    } catch {
      continue
    }

    const signal = lookup(signalId)
    if (signal && signal.__kind === 'signal') {
      signal.set(value)
    }
  }
}


---

# src/runtime/wire/wireSetAttribute.ts
// src/runtime/wire/wireSetAttribute.ts

import { lookup } from '../registry.ts'
import type { Signal } from '../../types.ts'
import { parseEachFieldId } from '../../be/parseEachFieldId.ts'
import { getEachState, registerEachBinding } from '../eachState.ts'

const ATTR_ATTR = 'data-state-attribute'

export function wireSetAttribute(el: Element): void {
  const spec = el.getAttribute(ATTR_ATTR)
  if (!spec) return

  let parsed: unknown
  try {
    parsed = JSON.parse(spec)
  } catch {
    return
  }

  if (!parsed || typeof parsed !== 'object') return
  const obj = parsed as Record<string, unknown>

  const condId = obj.condition
  const name = obj.name
  if (typeof condId !== 'string' || typeof name !== 'string') return

  // Static value path
  if (typeof obj.value === 'string') {
    const staticValue = obj.value

    const condParsed = parseEachFieldId(condId)
    if (condParsed) {
      const wrapper = el.closest('[data-state-each]')
      if (!wrapper) return
      const state = getEachState(wrapper)
      if (!state) return

      registerEachBinding(state, condParsed.keyValue, condParsed.field, (value) => {
        if (value) el.setAttribute(name, staticValue)
        else el.removeAttribute(name)
      })
      return
    }

    const cond = lookup(condId)
    if (!cond || (cond.__kind !== 'signal' && cond.__kind !== 'computed')) return

    const elRef = new WeakRef(el)
    let unsub: (() => void) | null = null
    const callback = (flag: unknown): void => {
      const derefed = elRef.deref()
      if (!derefed) {
        unsub?.()
        return
      }
      if (flag) derefed.setAttribute(name, staticValue)
      else derefed.removeAttribute(name)
    }
    unsub = cond.subscribe(callback)
    return
  }

  // Dynamic value path
  if (typeof obj.valueSignal === 'string') {
    const valueSig = lookup(obj.valueSignal)
    if (!valueSig || (valueSig.__kind !== 'signal' && valueSig.__kind !== 'computed')) return

    const cond = lookup(condId)
    if (!cond || (cond.__kind !== 'signal' && cond.__kind !== 'computed')) return

    const elRef = new WeakRef(el)
    let unsubCond: (() => void) | null = null
    let unsubVal: (() => void) | null = null

    const condCb = (flag: unknown): void => {
      const derefed = elRef.deref()
      if (!derefed) {
        unsubCond?.()
        unsubVal?.()
        return
      }
      if (flag) derefed.setAttribute(name, String(valueSig.get()))
      else derefed.removeAttribute(name)
    }
    const valCb = (v: unknown): void => {
      const derefed = elRef.deref()
      if (!derefed) {
        unsubCond?.()
        unsubVal?.()
        return
      }
      if ((cond as Signal<boolean>).get()) {
        derefed.setAttribute(name, String(v))
      }
    }
    unsubCond = cond.subscribe(condCb)
    unsubVal = valueSig.subscribe(valCb)
  }
}


---

# src/runtime/wire/wireText.ts
// src/runtime/wireText.ts

import { lookup } from '../registry.ts'
import { getEachState, registerEachBinding } from '../eachState.ts'
import { parseEachFieldId } from '../../be/parseEachFieldId.ts'

const TEXT_ATTR = 'data-state-text'

export function wireText(el: Element): void {
  const id = el.getAttribute(TEXT_ATTR)
  if (!id) return

  const parsed = parseEachFieldId(id)
  if (parsed) {
    const wrapper = el.closest('[data-state-each]')
    if (!wrapper) return
    const state = getEachState(wrapper)
    if (!state) return

    registerEachBinding(state, parsed.keyValue, parsed.field, (value) => {
      el.textContent = String(value)
    })
    return
  }

  const source = lookup(id)
  if (!source || (source.__kind !== 'signal' && source.__kind !== 'computed')) return

  const elRef = new WeakRef(el)
  let unsub: (() => void) | null = null
  unsub = source.subscribe((value) => {
    const derefed = elRef.deref()
    if (!derefed) {
      unsub?.()
      return
    }
    derefed.textContent = String(value)
  })
}


---

# src/runtime/wire/wireTree.ts
// src/runtime/wireTree.ts
//
// Walk a root's subtree and wire every element with any data-state-* attribute.
// `querySelectorAll('*')` + attribute-name check is O(N) — same complexity as
// Solid/Vue/Svelte hydration, but the constant factor is tiny (attribute name
// prefix check on ~5 attributes per element).
//
// Elements already wired (marker present) are skipped by wireElement — so
// calling wireTree twice on overlapping subtrees is safe.

import { wireElement } from './wireElement.ts'

export function wireTree(root: Document | Element): void {
  if (root instanceof Element && hasStateAttribute(root)) {
    wireElement(root)
  }

  for (const el of root.querySelectorAll('*')) {
    if (hasStateAttribute(el)) {
      wireElement(el)
    }
  }
}

function hasStateAttribute(el: Element): boolean {
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith('data-state-')) return true
  }
  return false
}


---

# src/ssr/StateScript.test.tsx
/** @jsxImportSource hono/jsx */

// src/ssr/StateScript.test.tsx

import { describe, it, expect, beforeEach } from 'vitest'
import { renderToString } from 'hono/jsx/dom/server'
import { StateScript } from './StateScript.tsx'
import { register, clearRegistry } from '../runtime/registry.ts'
import { signal } from '../fe/signal.ts'
import { serializeState, stateToJSON } from './serialize.ts'

beforeEach(() => {
  clearRegistry()
})

describe('StateScript', () => {
  it('renders a script tag with id="onewhoknows-state"', () => {
    const html = renderToString(<StateScript />)
    expect(html).toContain('id="onewhoknows-state"')
  })

  it('renders type="application/json"', () => {
    const html = renderToString(<StateScript />)
    expect(html).toContain('type="application/json"')
  })

  it('renders an empty object when nothing is registered', () => {
    const html = renderToString(<StateScript />)
    expect(html).toContain('>{}<')
  })

  it('includes registered signal values', () => {
    const s = Object.assign(signal(42), { __id: 'home.num' } as const)
    register({ num: s })

    const html = renderToString(<StateScript />)
    expect(html).toContain('"home.num":42')
  })

  it('renders multiple signals', () => {
    const a = Object.assign(signal(1), { __id: 'home.a' } as const)
    const b = Object.assign(signal('hi'), { __id: 'home.b' } as const)
    register({ a, b })

    const html = renderToString(<StateScript />)
    expect(html).toContain('"home.a":1')
    expect(html).toContain('"home.b":"hi"')
  })

  it('escapes < in signal values to prevent script-tag injection', () => {
    const s = Object.assign(signal('</script>'), { __id: 'home.x' } as const)
    register({ x: s })

    const html = renderToString(<StateScript />)
    expect(html).not.toContain('</script></script>')
    expect(html).toContain('\\u003c/script>')
  })

  it('renders a valid script tag with the correct structure', () => {
    const html = renderToString(<StateScript />)
    // Matches <script id="onewhoknows-state" type="application/json">...</script>
    // Attributes may be ordered differently depending on renderer
    expect(html).toMatch(/<script[^>]*id="onewhoknows-state"[^>]*>.*<\/script>/)
  })
})

describe('serializeState — overrides', () => {
  it('merges override values with signal values', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    expect(serializeState({ 'home.num': 99 })).toEqual({ 'home.num': 99 })
  })

  it('adds override keys that are not in the registry', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    expect(serializeState({ 'extra.key': 'hello' }))
      .toEqual({ 'home.num': 1, 'extra.key': 'hello' })
  })

  it('returns signal values unchanged when no overrides', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    expect(serializeState()).toEqual({ 'home.num': 1 })
    expect(serializeState(undefined)).toEqual({ 'home.num': 1 })
  })

  it('uses overrides to override signal values', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    const html = renderToString(<StateScript overrides={{ 'home.num': 42 }} />)
    expect(html).toContain('"home.num":42')
  })

  it('adds override keys not present in the registry', () => {
    const html = renderToString(<StateScript overrides={{ 'extra.key': 'hello' }} />)
    expect(html).toContain('"extra.key":"hello"')
  })

  it('renders without overrides', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    const html = renderToString(<StateScript />)
    expect(html).toContain('"home.num":1')
  })
})

describe('stateToJSON — overrides', () => {
  it('serializes merged overrides', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    expect(stateToJSON({ 'home.num': 42 })).toBe('{"home.num":42}')
  })

  it('escapes < in override values', () => {
    expect(stateToJSON({ 'x.y': '</script>' })).toContain('\\u003c/script>')
  })
})


---

# src/ssr/StateScript.tsx
// src/ssr/StateScript.tsx

import type { FC } from 'hono/jsx'
import { stateToJSON } from './serialize.ts'

export const StateScript: FC<{ overrides?: Record<string, unknown> }> = ({ overrides }) => (
  <script
    id="onewhoknows-state"
    type="application/json"
    dangerouslySetInnerHTML={{ __html: stateToJSON(overrides) }}
  />
)

---

# src/ssr/index.ts
// src/ssr/index.ts

export { StateScript } from './StateScript.tsx'
export { serializeState } from './serialize.ts'
export { stateToJSON } from './serialize.ts'


---

# src/ssr/serialize.ts
// src/ssr/serialize.ts

import { entries } from '../runtime/registry.ts'

export function serializeState(overrides?: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = {}
  for (const [id, value] of entries()) {
    if (value.__kind === 'signal') {
      data[id] = value.get()
    }
  }
  return { ...data, ...overrides }
}

export function stateToJSON(overrides?: Record<string, unknown>): string {
  const json = JSON.stringify(serializeState(overrides))
  return json.replace(/</g, '\\u003c')
}


---

# src/testing/createChangeContext.ts
// src/testing/createChangeContext.ts

import type { ChangeContext } from '../types.ts'
import { makeDomContext } from '../fe/makeDomContext.ts'

export function createChangeContext(el?: Element): ChangeContext {
  return makeDomContext(el) as ChangeContext
}


---

# src/testing/createMountContext.ts
// src/testing/createMountContext.ts (restore)

import type { MountContext } from '../types.ts'
import { makeDomContext } from '../fe/makeDomContext.ts'

export function createMountContext(el?: Element): MountContext {
  return makeDomContext(el) as MountContext
}


---

# src/testing/index.ts
// src/testing/index.ts

export { testState } from './testState.ts'
export { createMountContext } from './createMountContext.ts'
export { createChangeContext } from './createChangeContext.ts'


---

# src/testing/testState.ts
import { clearRegistry } from '../runtime/registry.ts'
import { signalsByKey } from '../fe/persist/signalsByKey.ts'
import { resetStorageSync } from '../fe/persist/startStorageSync.ts'
import { flushPersistWrites } from '../fe/persist/writePersist.ts'
import { resetScheduler } from '../fe/scheduler.ts'
import { resetBatch } from '../fe/batch.ts'

export function testState(): void {
  clearRegistry()
  signalsByKey.clear()
  resetStorageSync()
  resetScheduler()
  resetBatch()
  try {
    flushPersistWrites()  // commit any pending writes before clearing
  } catch { /* ignore */ }
  try {
    localStorage.clear()
  } catch { /* ignore */ }
  try {
    sessionStorage.clear()
  } catch { /* ignore */ }
}


---

# src/types.ts
// src/types.ts
//
// Single source of truth for @onewhoknows/state public types.
// Bucket index files (fe/index.ts, be/index.ts, compile/index.ts, …) re-export
// the subset each subpath exposes.
//
// Naming conventions:
//   Options — config object passed as the last argument to a call
//   Spec    — generic type-parameter shape for listener typing
//   Context — props passed to a listener callback
//   Args    — action payload field inside options/context (never a type name)
//   Target  — discriminated-union movement target

import type { Child } from 'hono/jsx'


// ─── Signals ─────────────────────────────────────────────────────────

export type Signal<T> = {
  readonly __kind: 'signal'
  get(): T
  /** Set the value directly. For updates derived from the current value, use `.update(fn)`. */
  set(v: T): void
  /** Compute the new value from the current value + DOM context. */
  update(fn: (ctx: UpdateContext<T>) => T): void
  subscribe(fn: (v: T) => void): () => void
  /** Read the value without registering as a computed dependency. */
  untrack(): T
}


export type Computed<T> = {
  readonly __kind: 'computed'
  get(): T
  subscribe(fn: (v: T) => void): () => void
  /** Read the value without registering as a computed dependency. */
  untrack(): T
}


export type ArrayDelta<T> =
  | { kind: 'add'; index: number; item: T }
  | { kind: 'remove'; index: number }
  | { kind: 'update'; index: number; item: T }
  | { kind: 'move'; from: number; to: number }
  | { kind: 'set'; list: readonly T[] }


export type ArraySignal<T> = {
  readonly __kind: 'array'
  get(): readonly T[]
  at(index: number): T | undefined
  find(predicate: (item: T) => boolean): T | undefined
  findIndex(predicate: (item: T) => boolean): number
  length(): number

  push(...items: T[]): void
  pop(): T | undefined
  updateAt(index: number, fn: (current: T) => T): void
  unshift(...items: T[]): void
  shift(): T | undefined
  insertAt(index: number, item: T): void
  removeAt(index: number): void
  removeWhere(predicate: (item: T) => boolean): void
  upsert(keyFn: (item: T) => string | number, item: T): void
  move(from: number, to: number): void
  set(list: T[]): void

  subscribe(fn: (list: readonly T[]) => void): () => void
  subscribeDelta(fn: (delta: ArrayDelta<T>) => void): () => void
  untrack(): readonly T[]
}


export type ArrState<T> = {
  items: T[]
  listSubscribers: Set<(list: readonly T[]) => void>
  deltaSubscribers: Set<(delta: ArrayDelta<T>) => void>
  persistWrite: () => void
  emit: (delta: ArrayDelta<T>) => void
  signalRef: { current: ArraySignal<T> | undefined }
}


export type Source = Signal<any> | Computed<any> | ArraySignal<any>


export type StateValue = Signal<any> | Computed<any> | Action<any> | ArraySignal<any>


export type SignalOptions =
  | { localStorage: string }
  | { sessionStorage: string }


// ─── Actions ─────────────────────────────────────────────────────────

export type Action<A extends any[] = any[], R = void> = {
  readonly __kind: 'action'
  (...args: A): R
}


// ─── Events ──────────────────────────────────────────────────────────

export type EventWith<E extends Element> = Event & {
  target: E
  currentTarget: E
}

export type KnownEventName = keyof GlobalEventHandlersEventMap

export type EventFor<E extends Element, N extends string> =
  N extends KnownEventName
  ? GlobalEventHandlersEventMap[N] & { target: E; currentTarget: E }
  : Event & { target: E; currentTarget: E }


// ─── Contexts ────────────────────────────────────────────────────────

export type DomContext = {
  doc: Document
  win: Window
  html: HTMLElement
  body: HTMLElement
  el: Element
}

export type UpdateContext<T> = DomContext & {
  readonly __isUpdateContext: true
  value: T
}

export type EventContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
> = Omit<DomContext, 'el'> & {
  readonly __isEventContext: true
  event: EventWith<E>
  feEachItem: R
  beArgs: A
  el: E
}

export type MountContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
> = Omit<DomContext, 'el'> & {
  readonly __isMountContext: true
  feEachItem: R
  beArgs: A
  el: E
}

export type ChangeContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
> = Omit<DomContext, 'el'> & {
  readonly __isChangeContext: true
  feEachItem: R
  beArgs: A
  el: E
}


// ─── Listener specs ──────────────────────────────────────────────────

export type EventListenerSpec = {
  feEachItem?: unknown
  el?: Element
  beArgs?: Record<string, unknown>
}

export type MountListenerSpec = {
  feEachItem?: unknown
  el?: Element
  beArgs?: Record<string, unknown>
}

export type ChangeListenerSpec = {
  feEachItem?: unknown
  el?: Element
  beArgs?: Record<string, unknown>
}

export type ResolveSpecEl<S extends { el?: Element }> =
  S extends { el: infer E extends Element } ? E : Element

export type ResolveSpecFeEachItem<S extends { feEachItem?: unknown }> =
  S extends { feEachItem: infer R } ? R : unknown

export type ResolveSpecBeArgs<S extends { beArgs?: Record<string, unknown> }> =
  NonNullable<S extends { beArgs: infer A } ? A : Record<string, unknown>>


// ─── Each ────────────────────────────────────────────────────────────

export type EachField<V> = {
  readonly __kind: 'eachField'
  readonly __id: string
  readonly __eachItemKey: string | number
  readonly __field: string
  get(): V
  subscribe(fn: (v: V) => void): () => void
  /**
   * Read the value without registering a computed dependency.
   * EachField does not participate in computed tracking — this is an
   * alias of `get()`, present for API symmetry with `Signal`/`Computed`.
   * (EachField reactivity comes from the EachState binding system, not
   * from `computed`'s dependency tracking.)
   */
  untrack(): V
}

export type EachItemAccessor<T> = {
  (): T
  <K extends keyof T>(key: K): EachField<T[K]>
  readonly __kind: 'eachItem'
  readonly __eachItemKey: string | number
}

export type EachOptions<T> = {
  /** The list signal or computed. Rendered in array order. */
  list: Signal<T[]> | Computed<T[]>
  /** Field name used to extract unique keys for reconciliation. */
  key: keyof T
  /**
   * Render one feEachItem. Returns an element or fragment (multiple top-level elements).
   * All top-level elements get `data-each-item="<keyValue>"`.
   */
  render: (feEachItem: EachItemAccessor<T>) => Child
  /**
   * Wrapper element. Cloned with `data-state-each` + `data-state-key` + children.
   * Must be an element — fragments/text throw at runtime.
   */
  wrapper?: Child
}


// ─── BE binding options ──────────────────────────────────────────────

export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>

export type OnEventOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
  beArgs?: A
  options?: ListenerOptions | boolean
  feEachItem?: EachItemAccessor<any>
}

export type OnMountOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
  beArgs?: A
  feEachItem?: EachItemAccessor<any>
}

export type OnChangeOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
  beArgs?: A
  feEachItem?: EachItemAccessor<any>
}

export type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export type ParsedEachField = {
  keyValue: string
  field: string
}


// ─── Helpers ─────────────────────────────────────────────────────────

export type MoveTargetDirection = 'up' | 'down'

export type MoveTarget =
  | { direction: MoveTargetDirection }
  | { to: number }


// ─── CreateSignals ───────────────────────────────────────────────────

export type CreateSignalsOptions = {
  /** Namespace prefix for auto-assigned `__id` values. */
  id?: string
}


// ─── Compile ─────────────────────────────────────────────────────────

export type StateKind = 'signal' | 'computed' | 'action'

export type StateKey = {
  key: string
  kind: StateKind
}

export type CompiledStateFile = {
  filePath: string
  fileBase: string
  keys: StateKey[]
}

export type CompileAllOptions = {
  srcDir: string
  outDir: string
  exclude?: string[]
}

export type CompileAllResult = {
  files: CompiledStateFile[]
  indexPath: string
}


// ─── Vite plugin ─────────────────────────────────────────────────────

export type StatePluginOptions = {
  srcDir?: string
  outDir?: string
  exclude?: string[]
}


// ─── Persist ─────────────────────────────────────────────────────


export type PersistInfo = {
  type: 'localStorage' | 'sessionStorage'
  key: string
}

export type PersistOptions =
  | { localStorage: string }
  | { sessionStorage: string }

export type PersistEntry = {
  signal: Signal<unknown>
  initial: unknown
}


// ─── Each ─────────────────────────────────────────────────────

export type EachConfig<T> = {
  /** The list signal or computed. Rendered in array order. */
  list: Signal<T[]> | Computed<T[]>
  /** Field name used to extract unique keys for reconciliation. */
  key: keyof T
  /**
   * Render one row. Returns an element or fragment (multiple top-level
   * elements). All top-level elements get `data-each-item="<keyValue>"`.
   */
  render: (row: EachItemAccessor<T>) => Child
  /**
   * Wrapper element. Cloned with `data-state-each` + `data-state-key` +
   * children (rows + template). If omitted, defaults to `<div />`.
   * Must be an element — fragments/text throw at runtime.
   */
  wrapper?: Child
}


---

# src/vite/index.ts
// src/vite/index.ts
//
// Public Vite plugin API.

export type { StatePluginOptions } from '../types.ts'
export { statePlugin } from './statePlugin.ts'


---

# src/vite/statePlugin.ts
// state/src/vite/statePlugin.ts

import path from 'node:path'
import type { Plugin } from 'vite'
import type { StatePluginOptions } from '../types.ts'
import { compileAll } from '../compile/compileAll.ts'
import { compileIncremental } from '../compile/compileIncremental.ts'


export function statePlugin(options: StatePluginOptions = {}): Plugin {
  const srcDir = options.srcDir ?? 'src'
  const outDir = options.outDir ?? '.state'
  const exclude = options.exclude

  const run = () => compileAll({ srcDir, outDir, exclude })
  const runIncremental = (filePath: string) =>
    compileIncremental(filePath, { srcDir, outDir, exclude })

  return {
    name: '@onewhoknows/state',
    enforce: 'pre',

    config() {
      return {
        resolve: {
          alias: {
            '@onewhoknows/state/compiled': path.resolve(process.cwd(), outDir, 'index.ts'),
          },
        },
      }
    },

    async configResolved() {
      await run()
    },

    configureServer(server) {
      const handler = async (file: string) => {
        if (!file.endsWith('.state.ts')) return
        await runIncremental(file)
      }

      server.watcher.on('add', handler)
      server.watcher.on('change', handler)
      server.watcher.on('unlink', handler)
    },
  }
}


---

# tsconfig.json
{
  "include": [
    "src"
  ],
  "exclude": [
    "src/**/*.test.ts",
    "src/**/*.test.tsx",
    "src/**/__fixtures__/**"
  ],
  "compilerOptions": {
    "noEmit": true,
    "strict": true,
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "rewriteRelativeImportExtensions": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationMap": true,
    "jsx": "react-jsx",
    "jsxImportSource": "hono/jsx",
    "lib": [
      "ESNext",
      "DOM",
      "DOM.Iterable"
    ],
    "types": [
      "node"
    ]
  }
}


---

# vitest/vitest.config.ts
// state/vitest/vitest.config.ts

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/compile/__fixtures__/**',
        'src/bin/bin.ts',
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
})


---

# writeFolderContent.ts
/// <reference types="node" />

// writeFolderContent.ts
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const OUTPUT_NAME = 'writeFolderContent.md';
const OUTPUT_PATH = path.join(ROOT, OUTPUT_NAME);

// Directories to skip entirely
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next']);

// Filename suffixes to skip
const SKIP_SUFFIXES = ['.test.ts'];

// Exact filenames to skip (matched against basename)
const SKIP_FILES = new Set([
  'LICENSE',
  'package-lock.json',
  'README.md',
  'TODO.md',
  'DEV.md',
]);

// Relative paths to skip (posix-style, matched against path relative to ROOT)
const SKIP_PATHS = new Set([
  'vitest/badge.svg',
  'vitest/coverage.json',
]);

function shouldSkipFile(name: string, relPath: string): boolean {
  if (SKIP_FILES.has(name)) return true;
  if (SKIP_PATHS.has(relPath)) return true;
  return SKIP_SUFFIXES.some((s) => name.endsWith(s));
}

async function* walk(dir: string): AsyncGenerator<string> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      yield* walk(full);
    } else if (entry.isFile()) {
      const relPath = path.relative(ROOT, full).split(path.sep).join('/');
      if (shouldSkipFile(entry.name, relPath)) continue;
      if (full === OUTPUT_PATH) continue;
      yield full;
    }
  }
}

const files: string[] = [];
for await (const file of walk(ROOT)) files.push(file);
files.sort();

const chunks: string[] = [];
for (const file of files) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const content = await readFile(file, 'utf8');
  chunks.push(`# ${rel}\n${content}`);
}

const output = chunks.join('\n\n---\n\n') + '\n';
await writeFile(OUTPUT_PATH, output, 'utf8');

console.log(`Wrote ${files.length} files → ${OUTPUT_NAME}`);

