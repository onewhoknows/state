// src/testing/find.ts

import type { Child } from 'hono/jsx'
import type { Vnode } from '../types.ts'
import { parseSelector } from './parseSelector.ts'
import { matchesChain } from './matchesChain.ts'
import { walkVnode } from './walkVnode.ts'

/**
 * Find the first vnode matching a CSS-lite selector (with descendant
 * combinator support). Depth-first pre-order — matches the first hit in
 * document order.
 */
export function find(vnode: Child, selector: string): Vnode | null {
  const chain = parseSelector(selector)
  let found: Vnode | null = null
  walkVnode(vnode, (node, ancestors) => {
    if (matchesChain(node, ancestors, chain)) {
      found = node
      return true
    }
  })
  return found
}
