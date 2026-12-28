// src/testing/findAll.ts

import type { Child } from 'hono/jsx'
import type { Vnode } from '../types.ts'
import { parseSelector } from './parseSelector.ts'
import { matchesChain } from './matchesChain.ts'
import { walkVnode } from './walkVnode.ts'

/**
 * Find every vnode matching a CSS-lite selector (with descendant combinator
 * support), in document order.
 */
export function findAll(vnode: Child, selector: string): Vnode[] {
  const chain = parseSelector(selector)
  const results: Vnode[] = []
  walkVnode(vnode, (node, ancestors) => {
    if (matchesChain(node, ancestors, chain)) results.push(node)
  })
  return results
}
