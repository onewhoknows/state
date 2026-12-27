// src/be/each/renderEachItem.ts
//
// Render one child via the render callback + apply `data-each-item` to
// top-level elements. Reusable for both real children (with an actual key value)
// and the template (with `__KEY__` as placeholder).
//
// Throws if the render callback doesn't return an element or fragment —
// bare text, null, component references, and numbers are not supported.

import type { Child } from 'hono/jsx'
import { walkTopLevelElements } from '../walkVnode.ts'
import type { EachItemAccessor } from '../../types.ts'

export function renderEachItem<T>(
  render: (feEachItem: EachItemAccessor<T>) => Child,
  feEachItemAccessor: EachItemAccessor<T>,
  feEachItemKeyValue: string,
): Child {
  const vnode = render(feEachItemAccessor)
  let hasElement = false

  walkTopLevelElements(vnode, (el) => {
    hasElement = true
    el.props['data-each-item'] = feEachItemKeyValue
  })

  if (!hasElement) {
    throw new Error(
      `each: render must return an element or fragment (got ${typeof vnode}). ` +
      `Bare text, component references, and null are not supported.`,
    )
  }

  return vnode
}
