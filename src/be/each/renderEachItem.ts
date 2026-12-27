// src/be/each/renderEachItem.ts
//
// Render one row via the user's render callback + apply `data-each-item` to
// top-level elements. Reusable for both real rows (with an actual key value)
// and the template (with `__KEY__` as placeholder).
//
// `feIndex` is forwarded to the render callback as its 2nd arg — real rows
// receive their 0-based position in the list; the template receives -1.
//
// Throws if the render callback doesn't return an element or fragment —
// bare text, null, component references, and numbers are not supported.

import type { Child } from 'hono/jsx'
import { walkTopLevelElements } from '../walkVnode.ts'
import type { EachItemAccessor } from '../../types.ts'

export function renderEachItem<T>(
  render: (row: EachItemAccessor<T>, feIndex: number) => Child,
  rowAccessor: EachItemAccessor<T>,
  rowKeyValue: string,
  feIndex: number,
): Child {
  const vnode = render(rowAccessor, feIndex)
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
