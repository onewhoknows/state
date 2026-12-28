import type { Child } from 'hono/jsx'
import type { Vnode } from '../types.ts'
import { parseSelector } from './parseSelector.ts'
import { matchesSelector } from './matchesSelector.ts'
import { walkVnode } from './walkVnode.ts'

/** Find every vnode matching a CSS-lite selector, in document order. */
export function findAll(vnode: Child, selector: string): Vnode[] {
  const sel = parseSelector(selector)
  const results: Vnode[] = []
  walkVnode(vnode, (node) => {
    if (matchesSelector(node, sel)) results.push(node)
  })
  return results
}
