// src/testing/walkVnode.ts

import type { Child } from 'hono/jsx'
import type { Vnode } from '../types.ts'

/**
 * Depth-first pre-order traversal. Returns `true` when traversal was halted
 * because `visit` returned `true` — the parent array loop uses this return
 * value to propagate the stop across siblings.
 *
 * Callers that don't care about the return value can ignore it (the function
 * is still effectively void for them).
 */
export function walkVnode(
  node: Child,
  visit: (v: Vnode) => boolean | void,
): boolean {
  if (node == null || typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean') {
    return false
  }
  if (Array.isArray(node)) {
    for (const child of node) {
      if (walkVnode(child, visit)) return true
    }
    return false
  }
  const v = node as Vnode
  if (visit(v) === true) return true
  if (v.children !== undefined) return walkVnode(v.children, visit)
  return false
}
