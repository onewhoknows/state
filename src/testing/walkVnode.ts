// src/testing/walkVnode.ts

import type { Child } from 'hono/jsx'
import type { Vnode } from '../types.ts'

/**
 * Depth-first pre-order traversal.
 *
 * The `visit` callback receives the current node AND its ancestor chain
 * (root-first, immediate parent last). Ancestors are push/pop'd as the
 * walk descends and returns — do NOT retain the array reference across
 * callback invocations.
 *
 * Returns `true` when traversal was halted because `visit` returned `true`
 * — the parent array loop uses this to propagate the stop across siblings.
 */
export function walkVnode(
  node: Child,
  visit: (v: Vnode, ancestors: Vnode[]) => boolean | void,
  ancestors: Vnode[] = [],
): boolean {
  if (node == null || typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean') {
    return false
  }
  if (Array.isArray(node)) {
    for (const child of node) {
      if (walkVnode(child, visit, ancestors)) return true
    }
    return false
  }
  const v = node as Vnode
  if (visit(v, ancestors) === true) return true
  if (v.children !== undefined) {
    ancestors.push(v)
    const stopped = walkVnode(v.children, visit, ancestors)
    ancestors.pop()
    return stopped
  }
  return false
}
