import type { StateNode, Vnode } from '../types.ts'

/** Read an attribute from a Vnode (via props) or a DOM Element (via getAttribute). */
export function readAttr(node: StateNode, name: string): string | null {
  if ('getAttribute' in node && typeof (node as Element).getAttribute === 'function') {
    return (node as Element).getAttribute(name)
  }
  const val = (node as Vnode).props?.[name]
  return typeof val === 'string' ? val : null
}
