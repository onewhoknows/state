// src/testing/matchesSelector.ts

import type { ParsedSelector, Vnode } from '../types.ts'

export function matchesSelector(node: Vnode, sel: ParsedSelector): boolean {
  const tagName = typeof node.tag === 'string'
    ? node.tag
    : typeof node.tag === 'function'
      ? (node.tag.name || undefined)
      : undefined

  if (sel.tag !== undefined && tagName !== sel.tag) return false

  const props = node.props ?? {}
  if (sel.className) {
    const cls = String(props.class ?? '')
    if (!cls.split(/\s+/).includes(sel.className)) return false
  }
  if (sel.id && props.id !== sel.id) return false
  if (sel.attr) {
    if (!(sel.attr in props)) return false
    if (sel.attrValue !== undefined && props[sel.attr] !== sel.attrValue) return false
  }
  return true
}
