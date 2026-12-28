import type { ParsedSelector, Vnode } from '../types.ts'

/** Word-boundary class check, tag/id/attr presence match. */
export function matchesSelector(node: Vnode, sel: ParsedSelector): boolean {
  if (sel.tag && node.tag !== sel.tag) return false
  const props = node.props ?? {}
  if (sel.className) {
    const cls = String(props.class ?? '')
    if (!cls.split(/\s+/).includes(sel.className)) return false
  }
  if (sel.id && props.id !== sel.id) return false
  if (sel.attr && !(sel.attr in props)) return false
  return true
}
