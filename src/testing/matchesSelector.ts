// src/testing/matchesSelector.ts

import type { ParsedSelector, Vnode } from '../types.ts'

/**
 * Match a vnode against a parsed selector.
 *
 * Handles all three tag forms:
 *   - string: server-side JSX (`hono/jsx` runtime)
 *   - symbol: fragments (never match a tag selector)
 *   - function: Hono's /dom runtime intrinsics — wraps form, input, button,
 *     select, textarea, and label as functions whose `.name` matches the tag
 *     (e.g. `function form() {}`). Match these by `.name`. Anonymous functions
 *     (empty name) yield `undefined` — they never satisfy an explicit tag check.
 *
 * The `sel.tag !== undefined` guard (vs. `sel.tag && ...`) treats an explicit
 * empty-string tag as "match empty-name tags" rather than "wildcard".
 */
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
  if (sel.attr && !(sel.attr in props)) return false
  return true
}
