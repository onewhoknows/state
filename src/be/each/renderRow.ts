// src/be/each/renderRow.ts
//
// Render one row via the user's render callback + apply `data-each-row` to
// top-level elements. Reusable for both real rows (with an actual key value)
// and the template (with `__KEY__` as placeholder).
//
// Throws if the render callback doesn't return an element or fragment —
// bare text, null, component references, and numbers are not supported.

import type { Child } from 'hono/jsx'
import { walkTopLevelElements } from '../walkVnode.ts'
import type { RowAccessor } from '../../fe/types.ts'

export function renderRow<T>(
  render: (row: RowAccessor<T>) => Child,
  rowAccessor: RowAccessor<T>,
  rowKeyValue: string,
): Child {
  const vnode = render(rowAccessor)
  let hasElement = false

  walkTopLevelElements(vnode, (el) => {
    hasElement = true
    el.props['data-each-row'] = rowKeyValue
  })

  if (!hasElement) {
    throw new Error(
      `each: render must return an element or fragment (got ${typeof vnode}). ` +
      `Bare text, component references, and null are not supported.`,
    )
  }

  return vnode
}
