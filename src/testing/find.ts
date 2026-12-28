import type { Child } from 'hono/jsx'
import type { Vnode } from '../types.ts'
import { parseSelector } from './parseSelector.ts'
import { matchesSelector } from './matchesSelector.ts'
import { walkVnode } from './walkVnode.ts'

/** Find the first vnode matching a CSS-lite selector. Depth-first pre-order. */
export function find(vnode: Child, selector: string): Vnode | null {
  const sel = parseSelector(selector)
  let found: Vnode | null = null
  walkVnode(vnode, (node) => {
    if (matchesSelector(node, sel)) {
      found = node
      return true
    }
  })
  return found
}
