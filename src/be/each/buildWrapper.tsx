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
